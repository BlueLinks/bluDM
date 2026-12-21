import { devices, expect, test, type Page } from "@playwright/test";
import type { EncounterRun, EncounterRunCombatant } from "../src/types";

test.use({ ...devices["iPad (gen 7)"], defaultBrowserType: "chromium" });

for (const viewport of [
  { width: 1080, height: 810 },
  { width: 1366, height: 1024 },
]) {
  test(`combat tracker scrolls on an iPad in landscape at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await mockCombatRun(page);
    await page.goto("/encounter-runs/scroll-run");

    const statusBar = page.getByRole("region", { name: "Encounter status" });
    const nextTurn = statusBar.getByRole("button", { name: "Next turn" });
    const lastTarget = page.getByRole("button", { name: /Guard 16/ });
    await expect(lastTarget).toBeAttached();
    await expect(lastTarget).not.toBeInViewport();

    const finishCombat = statusBar.getByRole("button", { name: "Finish Combat" });
    const [turnTop, finishTop] = await Promise.all([
      nextTurn.evaluate((el) => el.getBoundingClientRect().top),
      finishCombat.evaluate((el) => el.getBoundingClientRect().top),
    ]);
    expect(Math.abs(turnTop - finishTop)).toBeLessThan(8);

    const workspace = page.locator(".combat-tracker-page").locator("..");
    await expect(workspace).toHaveCSS("overflow-y", "auto");
    await expect.poll(() => workspace.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);

    const turnActions = page.getByRole("region", { name: "Turn actions" });
    const actor = turnActions.getByRole("group", { name: "Acting combatant" });
    const target = turnActions.getByRole("group", { name: "Current target" });
    const amount = turnActions.getByRole("spinbutton", { name: "HP adjustment amount" });
    const [actorBounds, amountBounds, targetBounds] = await Promise.all([
      actor.boundingBox(),
      amount.boundingBox(),
      target.boundingBox(),
    ]);
    expect(actorBounds!.x + actorBounds!.width).toBeLessThanOrEqual(amountBounds!.x);
    expect(amountBounds!.x + amountBounds!.width).toBeLessThanOrEqual(targetBounds!.x);

    const { x, startY, endY } = await workspace.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        x: Math.round(rect.left + rect.width / 2),
        startY: Math.round(rect.top + rect.height * 0.9),
        endY: Math.round(rect.top + rect.height * 0.1),
      };
    });

    // Individual touch events drive compositor scrolling on both Linux and macOS.
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y: startY }],
    });
    const gestureSteps = 6;
    for (let step = 1; step <= gestureSteps; step++) {
      const y = Math.round(startY + ((endY - startY) * step) / gestureSteps);
      await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
    }
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });

    await expect(lastTarget).toBeInViewport({ ratio: 1 });
    await expect(nextTurn).toBeInViewport({ ratio: 1 });
    await lastTarget.tap();
    await expect(page.getByRole("button", { name: "Edit Guard 16", exact: true })).toBeVisible();
  });
}

async function mockCombatRun(page: Page) {
  const run: EncounterRun = {
    id: "scroll-run",
    encounterId: "scroll-encounter",
    status: "active",
    isTest: true,
    currentRound: 1,
    currentTurnIndex: 0,
    startedAt: new Date().toISOString(),
    summary: {},
    combatants: [
      combatant("Hero", 0, "player"),
      ...Array.from({ length: 16 }, (_, index) => combatant(`Guard ${index + 1}`, index + 1)),
    ],
  };
  await page.route("**/api/auth/status", (route) =>
    route.fulfill({ json: { authenticated: true, setupRequired: false, localAuthEnabled: true } }),
  );
  await page.route("**/api/auth/providers", (route) => route.fulfill({ json: { providers: [] } }));
  await page.route("**/api/encounters/scroll-encounter", (route) =>
    route.fulfill({ json: { encounter: { name: "Landscape scroll check" } } }),
  );
  await page.route("**/api/encounter-runs/scroll-run", (route) => route.fulfill({ json: { run } }));
}

function combatant(
  displayName: string,
  index: number,
  side: "player" | "enemy" = "enemy",
): EncounterRunCombatant {
  return {
    id: `combatant-${index}`,
    encounterRunId: "scroll-run",
    sourceType: side === "player" ? "player" : "creature",
    side,
    displayName,
    colorLabel: "",
    avatarUrl: "",
    armorClass: 14,
    maxHitPoints: 20,
    currentHitPoints: 20,
    temporaryHitPoints: 0,
    maxHitPointsModifier: 0,
    armorClassBonus: 0,
    armorClassOverride: 0,
    maxHitPointsOverride: 0,
    currentHitPointsOverride: 0,
    initiative: 20 - index,
    initiativeSet: true,
    sortOrder: index,
    defeated: false,
    conditions: [],
    damageDealt: 0,
    damageTaken: 0,
    healingDone: 0,
    healingReceived: 0,
    kills: 0,
    deathSaveSuccesses: 0,
    deathSaveFailures: 0,
    stable: false,
    snapshot: {},
  };
}

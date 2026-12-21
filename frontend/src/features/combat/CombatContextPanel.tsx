import {
  HeartPulse,
  ListChecks,
  MoreHorizontal,
  Shield,
  ShieldCheck,
  Swords,
  WandSparkles,
  X,
} from "lucide-react";
import { ActionRow } from "../../components/layout";
import { damageTypeOptions } from "../../components/shared/damageTypes";
import { InitialsAvatar, StatChip } from "../../components/shared/displayPrimitives";
import { Button, Input, Select } from "../../components/ui";
import { effectiveAC, effectiveMaxHP, isRollableCreatureAction } from "../../lib/domain/combat";
import type { CreatureAction, CreatureSpell, EncounterRunCombatant } from "../../types";
import { CombatActionPicker } from "./CombatActionPicker";
import { DeathSaveControls } from "./combatWidgets";
import "./combatTurnLayout.scss";

export type HpMultiplier = "half" | "full" | "double";

export function CombatContextPanel({
  actions,
  actor,
  actorNeedsDeathSaves,
  combatants,
  currentTurn,
  damageType,
  hpAmount,
  hpMultiplier,
  spellSlotsTracked,
  spells,
  targetIDs,
  onAction,
  onActorChange,
  onAmountChange,
  onClearTargets,
  onDamageTypeChange,
  onDeathSave,
  onHpMultiplierChange,
  onManual,
  onManualResolution,
  onOpenManualSlots,
  onOpenCombatLog,
  onOpenSpells,
  onRequestSave,
  onRemoveTarget,
}: {
  actions: CreatureAction[];
  actor: EncounterRunCombatant;
  actorNeedsDeathSaves: boolean;
  combatants: EncounterRunCombatant[];
  currentTurn: EncounterRunCombatant;
  damageType: string;
  hpAmount: string;
  hpMultiplier: HpMultiplier;
  spellSlotsTracked: boolean;
  spells: CreatureSpell[];
  targetIDs: string[];
  onAction: (action: CreatureAction, event?: React.MouseEvent) => void;
  onActorChange: (id: string) => void;
  onAmountChange: (value: string) => void;
  onClearTargets: () => void;
  onDamageTypeChange: (value: string) => void;
  onDeathSave: (
    action: "success" | "failure" | "undo-success" | "undo-failure" | "stabilize",
  ) => void;
  onHpMultiplierChange: (multiplier: HpMultiplier) => void;
  onManual: (mode: "damage" | "healing" | "temporary") => void;
  onManualResolution: () => void;
  onOpenManualSlots: () => void;
  onOpenCombatLog: () => void;
  onOpenSpells: (spell?: CreatureSpell) => void;
  onRequestSave: () => void;
  onRemoveTarget: (id: string) => void;
}) {
  const targets = combatants.filter((combatant) => targetIDs.includes(combatant.id));
  const hasTargets = targets.length > 0;
  const firstRollableAction = actions.find(isRollableCreatureAction);
  const actionDisabledReason =
    targets.length === 0
      ? "Select one target before choosing an attack."
      : targets.length > 1
        ? "Attacks currently resolve against one target at a time."
        : undefined;

  return (
    <section
      aria-label="Turn actions"
      className="combat-panel @container/turn rounded-lg border border-border bg-card p-2"
    >
      <div className="combat-turn-layout grid gap-2">
        <div className="combat-turn-actor min-w-0" role="group" aria-label="Acting combatant">
          <CombatantSummary
            combatant={actor}
            detail={`Initiative ${actor.initiativeSet ? actor.initiative : "—"}`}
          />
        </div>
        <div className="combat-turn-target min-w-0" role="group" aria-label="Current target">
          <TargetSummary
            targets={targets}
            onClearTargets={onClearTargets}
            onRemoveTarget={onRemoveTarget}
          />
        </div>
        <div className="combat-turn-controls relative grid min-w-0 content-center gap-2">
          {actorNeedsDeathSaves ? (
            <DeathSaveControls combatant={actor} onDeathSave={onDeathSave} />
          ) : (
            <>
              <div className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-2 @min-[22rem]/turn:grid-cols-[5rem_repeat(2,minmax(0,1fr))]">
                <Input
                  aria-label="HP adjustment amount"
                  className="!px-2 text-center font-semibold tabular-nums"
                  inputMode="numeric"
                  min={0}
                  placeholder="Amount"
                  type="number"
                  value={hpAmount}
                  onChange={(event) => onAmountChange(event.target.value)}
                />
                <CombatActionPicker
                  actions={actions}
                  actionDisabledReason={actionDisabledReason}
                  spells={spells}
                  triggerLabel={
                    firstRollableAction?.name || spells[0]?.spellName || "Choose action"
                  }
                  onAction={onAction}
                  onSpell={onOpenSpells}
                />
                <Select
                  ariaLabel="Damage type"
                  className="col-span-full @min-[22rem]/turn:col-auto"
                  value={damageType}
                  placeholder="Damage type"
                  options={damageTypeOptions()}
                  onValueChange={onDamageTypeChange}
                />
              </div>
              <ActionRow className="min-w-0">
                <Button
                  className="min-h-10 flex-auto basis-2/5 whitespace-nowrap @sm/turn:basis-auto"
                  type="button"
                  size="sm"
                  icon={Swords}
                  variant="danger"
                  disabled={!hasTargets}
                  onClick={() => onManual("damage")}
                >
                  Damage
                </Button>
                <Button
                  className="min-h-10 flex-auto basis-2/5 whitespace-nowrap @sm/turn:basis-auto"
                  type="button"
                  size="sm"
                  icon={HeartPulse}
                  variant="success"
                  disabled={!hasTargets}
                  onClick={() => onManual("healing")}
                >
                  Heal
                </Button>
                <Button
                  className="min-h-10 flex-auto basis-2/5 whitespace-nowrap @sm/turn:basis-auto"
                  type="button"
                  size="sm"
                  icon={ShieldCheck}
                  variant="outline"
                  disabled={!hasTargets}
                  onClick={onRequestSave}
                >
                  Request save
                </Button>
                <MoreActions
                  actor={actor}
                  combatants={combatants}
                  currentTurn={currentTurn}
                  hasTargets={hasTargets}
                  hpMultiplier={hpMultiplier}
                  spellSlotsTracked={spellSlotsTracked}
                  spells={spells}
                  onActorChange={onActorChange}
                  onHpMultiplierChange={onHpMultiplierChange}
                  onManualResolution={onManualResolution}
                  onOpenCombatLog={onOpenCombatLog}
                  onOpenManualSlots={onOpenManualSlots}
                  onOpenSpells={onOpenSpells}
                  onTemporary={() => onManual("temporary")}
                />
              </ActionRow>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function CombatantSummary({
  combatant,
  detail,
  removable = false,
  onRemove,
}: {
  combatant: EncounterRunCombatant;
  detail: string;
  removable?: boolean;
  onRemove?: () => void;
}) {
  return (
    <div className="flex h-full min-w-0 items-center gap-2 rounded-md border border-border bg-background px-2.5 py-2">
      <InitialsAvatar name={combatant.displayName} size="sm" src={combatant.avatarUrl} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold" title={combatant.displayName}>
          {combatant.displayName}
        </div>
        <div className="text-xs text-muted-foreground">{detail}</div>
        <div className="mt-1 flex min-w-0 flex-wrap gap-1">
          <StatChip
            className="!px-1.5 !py-0.5"
            icon={Shield}
            label="AC"
            tone="primary"
            value={effectiveAC(combatant)}
          />
          <StatChip
            className="!px-1.5 !py-0.5"
            icon={HeartPulse}
            label="HP"
            tone="tertiary"
            value={`${combatant.currentHitPoints} / ${effectiveMaxHP(combatant)}`}
          />
        </div>
      </div>
      {removable ? (
        <button
          type="button"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground transition hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
          aria-label={`Remove ${combatant.displayName} from targets`}
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

function TargetSummary({
  targets,
  onClearTargets,
  onRemoveTarget,
}: {
  targets: EncounterRunCombatant[];
  onClearTargets: () => void;
  onRemoveTarget: (id: string) => void;
}) {
  if (targets.length === 0) {
    return (
      <div className="grid h-full place-items-center rounded-md border border-dashed border-border bg-background px-3 py-2 text-center text-sm text-muted-foreground">
        Select a target from the turn order
      </div>
    );
  }
  const target = targets[0];
  return (
    <div className="relative h-full min-w-0">
      <CombatantSummary
        combatant={target}
        detail={targets.length > 1 ? `Targeting · +${targets.length - 1}` : "Targeting"}
        removable={targets.length > 1}
        onRemove={() => onRemoveTarget(target.id)}
      />
      {targets.length > 1 ? (
        <button
          type="button"
          className="absolute right-2 top-1 text-[0.65rem] font-semibold text-muted-foreground hover:text-foreground"
          onClick={onClearTargets}
        >
          Clear all
        </button>
      ) : null}
    </div>
  );
}

function MoreActions({
  actor,
  combatants,
  currentTurn,
  hasTargets,
  hpMultiplier,
  spellSlotsTracked,
  spells,
  onActorChange,
  onHpMultiplierChange,
  onManualResolution,
  onOpenCombatLog,
  onOpenManualSlots,
  onOpenSpells,
  onTemporary,
}: {
  actor: EncounterRunCombatant;
  combatants: EncounterRunCombatant[];
  currentTurn: EncounterRunCombatant;
  hasTargets: boolean;
  hpMultiplier: HpMultiplier;
  spellSlotsTracked: boolean;
  spells: CreatureSpell[];
  onActorChange: (id: string) => void;
  onHpMultiplierChange: (multiplier: HpMultiplier) => void;
  onManualResolution: () => void;
  onOpenCombatLog: () => void;
  onOpenManualSlots: () => void;
  onOpenSpells: (spell?: CreatureSpell) => void;
  onTemporary: () => void;
}) {
  return (
    <details name="combat-turn-menu" className="flex-auto basis-2/5 @sm/turn:basis-auto">
      <summary className="inline-flex min-h-10 w-full cursor-pointer list-none items-center justify-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-semibold transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 [&::-webkit-details-marker]:hidden">
        <MoreHorizontal className="h-4 w-4" />
        More
      </summary>
      <div className="absolute right-0 top-full z-30 mt-1 grid w-full max-w-xs gap-3 rounded-lg border border-border bg-card p-3 shadow-xl">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
          Acting combatant
          <Select
            value={actor.id}
            placeholder="Choose combatant"
            options={combatants.map((combatant) => ({
              value: combatant.id,
              label: `${combatant.displayName}${combatant.id === currentTurn.id ? " · current turn" : ""}`,
            }))}
            onValueChange={onActorChange}
          />
        </label>
        <div className="grid grid-cols-3 gap-1 rounded-md border border-border bg-surface p-1">
          {(["half", "full", "double"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={hpMultiplier === option}
              className={[
                "rounded px-2 py-1.5 text-xs font-semibold capitalize transition",
                hpMultiplier === option
                  ? "bg-primary text-primary-foreground"
                  : "text-surface-foreground hover:bg-card hover:text-foreground",
              ].join(" ")}
              onClick={() => onHpMultiplierChange(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="grid gap-1">
          <Button type="button" icon={ListChecks} variant="ghost" onClick={onOpenCombatLog}>
            Combat log
          </Button>
          <Button
            type="button"
            icon={ListChecks}
            variant="ghost"
            disabled={!hasTargets}
            onClick={onManualResolution}
          >
            Manual result
          </Button>
          <Button
            type="button"
            icon={HeartPulse}
            variant="ghost"
            disabled={!hasTargets}
            onClick={onTemporary}
          >
            Grant temporary HP
          </Button>
          {spells.length > 0 ? (
            <Button
              type="button"
              icon={WandSparkles}
              variant="ghost"
              onClick={() => onOpenSpells()}
            >
              Browse spells
            </Button>
          ) : null}
          {spellSlotsTracked ? (
            <Button type="button" icon={WandSparkles} variant="ghost" onClick={onOpenManualSlots}>
              Manage spell slots
            </Button>
          ) : null}
        </div>
      </div>
    </details>
  );
}

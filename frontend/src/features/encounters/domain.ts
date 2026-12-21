import { avatarImageSrc } from "../../components/AvatarImagePicker";
import { defaultCombatantColor } from "../../lib/domain/options";
import { rollHitDiceClient } from "../../lib/domain/combat";
import { createId } from "../../lib/domain/ids";
import type { Creature, DraftCombatant, Encounter, EncounterCombatant, Player } from "../../types";

export type EncounterMetaDraft = {
  name: string;
  description: string;
  status: string;
  location: string;
  locationId: string;
  roomNumber: string;
};

export function draftFromPlayer(encounterID: string, player: Player): DraftCombatant {
  return {
    id: `draft-player-${player.id}-${createId("draft")}`,
    encounterId: encounterID,
    sourceType: "player",
    playerId: player.id,
    creatureId: "",
    side: "player",
    displayName: player.characterName,
    colorLabel: "",
    avatarUrl: avatarImageSrc(player.avatarAssetId, player.avatarUrl),
    armorClass: player.armorClass,
    maxHitPoints: player.maxHitPoints,
    currentHitPoints: player.currentHitPoints,
    rolledHp: false,
    sortOrder: 0,
    snapshot: { player },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pendingAdd: { sourceType: "player", playerId: player.id, rolledHp: false },
  };
}

export function draftFromCreature(
  encounterID: string,
  creature: Creature,
  side: "friendly" | "enemy",
  rolledHp: boolean,
  index: number,
  count: number,
): DraftCombatant {
  const hp = rolledHp
    ? rollHitDiceClient(creature.hitDice, creature.hitPoints)
    : creature.hitPoints;
  const displayName = count > 1 ? `${creature.name} (${index + 1})` : creature.name;
  return {
    id: `draft-creature-${creature.id}-${createId("draft")}`,
    encounterId: encounterID,
    sourceType: "creature",
    playerId: "",
    creatureId: creature.id,
    side,
    displayName,
    colorLabel: defaultCombatantColor,
    avatarUrl: avatarImageSrc(creature.imageAssetId, creature.avatarUrl),
    armorClass: creature.armorClass,
    maxHitPoints: hp,
    currentHitPoints: hp,
    rolledHp,
    sortOrder: 0,
    snapshot: { creature },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pendingAdd: {
      sourceType: "creature",
      creatureId: creature.librarySource === "standard" ? "" : creature.id,
      standardCreatureId: creature.librarySource === "standard" ? creature.id : "",
      rolledHp,
    },
  };
}

export function previewCreatureForCombatant(
  combatant: EncounterCombatant,
  creatures: Creature[],
): Creature | null {
  if (combatant.sourceType !== "creature") return null;
  const snapshot = combatant.snapshot;
  const nested = snapshot.creature;
  const source =
    nested && typeof nested === "object" && !Array.isArray(nested)
      ? (nested as Record<string, unknown>)
      : snapshot;
  const id = [combatant.creatureId, snapshot.standardCreatureId, source.id].find(
    (value): value is string => typeof value === "string" && value.length > 0,
  );
  const current = creatures.find((creature) => creature.id === id);
  if (current) return current;
  if (typeof source.name !== "string") return null;
  const statBlock = source.statBlock;
  return {
    id: id ?? "",
    name: source.name,
    description: typeof source.description === "string" ? source.description : "",
    size: typeof source.size === "string" ? source.size : "",
    creatureType: typeof source.creatureType === "string" ? source.creatureType : "",
    alignment: typeof source.alignment === "string" ? source.alignment : "",
    armorClass: typeof source.armorClass === "number" ? source.armorClass : combatant.armorClass,
    hitPoints: typeof source.hitPoints === "number" ? source.hitPoints : combatant.maxHitPoints,
    hitDice: typeof source.hitDice === "string" ? source.hitDice : "",
    challengeRating: typeof source.challengeRating === "string" ? source.challengeRating : "",
    xp: typeof source.xp === "number" ? source.xp : 0,
    imageAssetId: typeof source.imageAssetId === "string" ? source.imageAssetId : undefined,
    avatarUrl: typeof source.avatarUrl === "string" ? source.avatarUrl : combatant.avatarUrl,
    librarySource: source.librarySource === "standard" ? "standard" : "user",
    readOnly: true,
    sourceKey: typeof source.sourceKey === "string" ? source.sourceKey : "",
    sourceLabel: typeof source.sourceLabel === "string" ? source.sourceLabel : "",
    statBlock:
      statBlock && typeof statBlock === "object" && !Array.isArray(statBlock)
        ? (statBlock as Record<string, unknown>)
        : {},
    createdAt: typeof source.createdAt === "string" ? source.createdAt : "",
    updatedAt: typeof source.updatedAt === "string" ? source.updatedAt : "",
  };
}

export function encounterDirty(saved: EncounterCombatant[], draft: DraftCombatant[]) {
  if (saved.length !== draft.length) return true;
  const savedByID = new Map(saved.map((combatant) => [combatant.id, combatant]));
  return draft.some(
    (combatant) => combatant.pendingAdd || combatantChanged(savedByID.get(combatant.id), combatant),
  );
}

export function encounterMetaChanged(encounter: Encounter | null, meta: EncounterMetaDraft) {
  if (!encounter) return false;
  return (
    encounter.name !== meta.name ||
    encounter.description !== meta.description ||
    encounter.status !== meta.status ||
    encounter.location !== meta.location ||
    (encounter.locationId ?? "") !== meta.locationId ||
    encounter.roomNumber !== meta.roomNumber
  );
}

export function combatantChanged(saved: EncounterCombatant | undefined, draft: EncounterCombatant) {
  if (!saved) return true;
  return (
    saved.side !== draft.side ||
    saved.displayName !== draft.displayName ||
    saved.colorLabel !== draft.colorLabel ||
    saved.avatarUrl !== draft.avatarUrl ||
    saved.armorClass !== draft.armorClass ||
    saved.maxHitPoints !== draft.maxHitPoints ||
    saved.currentHitPoints !== draft.currentHitPoints
  );
}

export function creatureSummary(creature: Creature, campaignLinked: boolean) {
  const parts = [
    creature.size.trim(),
    creature.creatureType.trim(),
    creature.challengeRating.trim() ? `CR ${creature.challengeRating.trim()}` : "",
    `${creature.xp} XP`,
    creature.librarySource === "standard" ? creature.sourceLabel || "Standard" : "",
    campaignLinked ? "Campaign NPC" : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

export function playerClassLevel(player: Player) {
  const className =
    typeof player.characterSheet.className === "string" ? player.characterSheet.className : "";
  const level =
    typeof player.characterSheet.level === "number" ? player.characterSheet.level : undefined;
  return [level ? `Level ${level}` : "", className].filter(Boolean).join(" ") || "Character sheet";
}

export function combatantPlayerClassLevel(combatant: EncounterCombatant) {
  const player = combatant.snapshot?.player;
  const sheetValue =
    player && typeof player === "object"
      ? ((player as Record<string, unknown>).characterSheet ??
        (player as Record<string, unknown>).character_sheet)
      : null;
  if (sheetValue && typeof sheetValue === "object") {
    const sheet = sheetValue as Record<string, unknown>;
    const className =
      typeof (sheet.className ?? sheet.class_name) === "string"
        ? String(sheet.className ?? sheet.class_name)
        : "";
    return ["Player character", className].filter(Boolean).join(" · ");
  }
  return "Player character";
}

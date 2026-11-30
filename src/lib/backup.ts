import type { AttributeKey, MonarchState } from "@/types";
import { ATTRIBUTE_KEYS } from "./constants";

/**
 * Backup validation. An imported file is untrusted, so we never spread it
 * blindly into the store: we check the essential shape, drop anything we
 * don't recognise, and fill missing collections with safe defaults. Returns
 * a normalized MonarchState, or null if the file isn't a Monarch backup.
 */

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function asArray<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

function normalizeAttributes(v: unknown): Record<AttributeKey, number> {
  const src = isObject(v) ? v : {};
  return ATTRIBUTE_KEYS.reduce(
    (acc, k) => {
      const n = Number(src[k]);
      acc[k] = Number.isFinite(n) && n >= 0 ? n : 0;
      return acc;
    },
    {} as Record<AttributeKey, number>,
  );
}

export function validateState(input: unknown): MonarchState | null {
  if (!isObject(input)) return null;
  const profile = input.profile;
  // A valid backup must at least carry a profile with a numeric totalXp.
  if (!isObject(profile) || typeof profile.totalXp !== "number") return null;

  return {
    profile: {
      id: typeof profile.id === "string" ? profile.id : "usr_restored",
      name: typeof profile.name === "string" ? profile.name : "Monarch",
      avatarSeed: typeof profile.avatarSeed === "string" ? profile.avatarSeed : "seed",
      avatarImage: typeof profile.avatarImage === "string" ? profile.avatarImage : undefined,
      avatarEmoji: typeof profile.avatarEmoji === "string" ? profile.avatarEmoji : undefined,
      identity: typeof profile.identity === "string" ? profile.identity : undefined,
      heightCm: typeof profile.heightCm === "number" ? profile.heightCm : undefined,
      weightKg: typeof profile.weightKg === "number" ? profile.weightKg : undefined,
      targetWeightKg:
        typeof profile.targetWeightKg === "number" ? profile.targetWeightKg : undefined,
      totalXp: Math.max(0, Math.floor(profile.totalXp)),
      createdAt:
        typeof profile.createdAt === "string" ? profile.createdAt : new Date().toISOString(),
    },
    goals: asArray(input.goals),
    quests: asArray(input.quests),
    habits: asArray(input.habits),
    habitLogs: asArray(input.habitLogs),
    bosses: asArray(input.bosses),
    attributes: normalizeAttributes(input.attributes),
    dailyXpTarget:
      typeof input.dailyXpTarget === "number" && input.dailyXpTarget > 0
        ? Math.round(input.dailyXpTarget)
        : 100,
  };
}

/** Suggested filename for an export, dated for easy sorting. */
export function backupFilename(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `monarch-os-backup-${y}-${m}-${d}.json`;
}

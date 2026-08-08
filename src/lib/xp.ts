/**
 * XP → Level → Rank progression engine.
 *
 * Pure, deterministic, side-effect free — so it is fully unit-testable and
 * safe to reuse anywhere (UI, AI validation, future server).
 *
 * Curve design: the XP needed to *reach* level L grows quadratically, so
 * early levels come fast (dopamine) and later levels demand real, sustained
 * work (prevents leveling too quickly). The increment to reach level L is
 * 50*L, giving the exact reference curve:
 *   L1=0, L2=100, L3=250, L4=450, L5=700, L6=1000 ...
 */

export const RANKS = [
  "E",
  "D",
  "C",
  "B",
  "A",
  "S",
  "SS",
  "SSS",
  "MONARCH",
] as const;

export type Rank = (typeof RANKS)[number];

/** Minimum level required to hold each rank. */
const RANK_MIN_LEVEL: Record<Rank, number> = {
  E: 1,
  D: 5,
  C: 10,
  B: 17,
  A: 25,
  S: 35,
  SS: 50,
  SSS: 70,
  MONARCH: 100,
};

/**
 * Total (cumulative) XP required to reach a given level.
 * Level 1 = 0 XP. Closed form: 25*L*(L+1) - 50.
 */
export function totalXpForLevel(level: number): number {
  if (level <= 1) return 0;
  return 25 * level * (level + 1) - 50;
}

/** The level a given amount of all-time XP corresponds to. */
export function levelForXp(totalXp: number): number {
  if (totalXp <= 0) return 1;
  // Invert 25*L^2 + 25*L - 50 = xp, then clamp with a guard loop for
  // rounding safety at boundaries.
  const approx = Math.floor(
    (-25 + Math.sqrt(625 + 100 * (50 + totalXp))) / 50,
  );
  let level = Math.max(1, approx);
  while (totalXpForLevel(level + 1) <= totalXp) level += 1;
  while (totalXpForLevel(level) > totalXp) level -= 1;
  return Math.max(1, level);
}

export function rankForLevel(level: number): Rank {
  let rank: Rank = "E";
  for (const r of RANKS) {
    if (level >= RANK_MIN_LEVEL[r]) rank = r;
  }
  return rank;
}

export interface LevelProgress {
  level: number;
  rank: Rank;
  totalXp: number;
  /** XP accumulated inside the current level. */
  xpIntoLevel: number;
  /** XP span of the current level (to next level). */
  xpForThisLevel: number;
  /** Absolute XP needed to hit the next level. */
  xpToNext: number;
  /** 0..1 progress through the current level. */
  progress: number;
}

/** Everything the UI needs to render a character's standing from raw XP. */
export function getLevelProgress(totalXp: number): LevelProgress {
  const xp = Math.max(0, Math.floor(totalXp));
  const level = levelForXp(xp);
  const floor = totalXpForLevel(level);
  const ceil = totalXpForLevel(level + 1);
  const span = ceil - floor;
  const into = xp - floor;
  return {
    level,
    rank: rankForLevel(level),
    totalXp: xp,
    xpIntoLevel: into,
    xpForThisLevel: span,
    xpToNext: ceil - xp,
    progress: span > 0 ? into / span : 0,
  };
}

/** Next rank the user is climbing toward, or null if already MONARCH. */
export function nextRank(level: number): { rank: Rank; atLevel: number } | null {
  const current = rankForLevel(level);
  const idx = RANKS.indexOf(current);
  if (idx >= RANKS.length - 1) return null;
  const next = RANKS[idx + 1];
  return { rank: next, atLevel: RANK_MIN_LEVEL[next] };
}

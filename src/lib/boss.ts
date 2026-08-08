import type { Boss } from "@/types";

/**
 * Boss HP is derived from its milestones — each milestone's `hp` is the damage
 * dealt when completed. Keeping HP derived (never stored) means the bar can
 * never disagree with the checklist.
 */

export function bossMaxHp(boss: Boss): number {
  return boss.milestones.reduce((sum, m) => sum + m.hp, 0);
}

export function bossRemainingHp(boss: Boss): number {
  return boss.milestones.filter((m) => !m.done).reduce((sum, m) => sum + m.hp, 0);
}

/** 0..1 damage dealt so far. A boss with no milestones is at 0 progress. */
export function bossProgress(boss: Boss): number {
  const max = bossMaxHp(boss);
  if (max <= 0) return 0;
  return (max - bossRemainingHp(boss)) / max;
}

/** A boss is defeated once it has milestones and all of them are done. */
export function isBossDefeated(boss: Boss): boolean {
  return boss.milestones.length > 0 && boss.milestones.every((m) => m.done);
}

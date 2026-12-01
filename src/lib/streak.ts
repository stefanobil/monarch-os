import type { HabitLog, Quest } from "@/types";
import { shiftISO } from "./habits";
import { todayISO } from "./util";

/**
 * The global "active day" streak: consecutive days on which the user did
 * something real (completed a quest or logged a habit). Forgiving in the same
 * way habit streaks are — a not-yet-active *today* doesn't break a streak that
 * was alive yesterday.
 */

/** Set of YYYY-MM-DD dates on which there was any real activity. */
export function collectActivityDates(quests: Quest[], habitLogs: HabitLog[]): Set<string> {
  const dates = new Set<string>();
  for (const q of quests) {
    if (q.status === "done" && q.completedAt) dates.add(q.completedAt.slice(0, 10));
  }
  for (const l of habitLogs) dates.add(l.date);
  return dates;
}

/** Consecutive active days counting back from today (or yesterday if today is idle). */
export function activeDayStreak(dates: Set<string>, today = todayISO()): number {
  let cursor = dates.has(today) ? today : shiftISO(today, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = shiftISO(cursor, -1);
  }
  return streak;
}

/** Longest run of consecutive active days across all history. */
export function bestActiveDayStreak(dates: Set<string>): number {
  const sorted = [...dates].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev && shiftISO(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

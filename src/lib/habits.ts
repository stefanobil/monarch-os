import type { Habit, HabitLog } from "@/types";
import { todayISO } from "./util";

/**
 * Habit streak + scheduling logic. Pure and deterministic.
 *
 * Design principle from the brief: reward consistency, don't punish harshly.
 * A daily streak is "alive" as long as today OR yesterday is done — so an
 * as-yet-uncompleted today never shows your streak as already broken.
 */

/** Shift a YYYY-MM-DD date by a number of days (local, DST-safe enough). */
export function shiftISO(iso: string, deltaDays: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + deltaDays);
  return todayISO(d);
}

/** Monday (start of week) for the week containing the given date. */
export function mondayOf(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  const dow = (d.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  d.setDate(d.getDate() - dow);
  return todayISO(d);
}

function logDatesFor(habitId: string, logs: HabitLog[]): Set<string> {
  return new Set(logs.filter((l) => l.habitId === habitId).map((l) => l.date));
}

export function loggedToday(habit: Habit, logs: HabitLog[], today = todayISO()): boolean {
  return logs.some((l) => l.habitId === habit.id && l.date === today);
}

/** Completions logged this (Mon–Sun) week. */
export function weekCompletions(habit: Habit, logs: HabitLog[], today = todayISO()): number {
  const start = mondayOf(today);
  const end = shiftISO(start, 6);
  return logs.filter(
    (l) => l.habitId === habit.id && l.date >= start && l.date <= end,
  ).length;
}

/** Whether the habit still needs action today. */
export function isDueToday(habit: Habit, logs: HabitLog[], today = todayISO()): boolean {
  if (loggedToday(habit, logs, today)) return false;
  if (habit.frequency === "daily") return true;
  return weekCompletions(habit, logs, today) < habit.weeklyTarget;
}

function dailyCurrentStreak(dates: Set<string>, today: string): number {
  let cursor = dates.has(today) ? today : shiftISO(today, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = shiftISO(cursor, -1);
  }
  return streak;
}

function dailyBestStreak(dates: Set<string>): number {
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

function weeklySucceededWeeks(dates: Set<string>, target: number): Set<string> {
  const perWeek = new Map<string, number>();
  for (const d of dates) {
    const w = mondayOf(d);
    perWeek.set(w, (perWeek.get(w) ?? 0) + 1);
  }
  const ok = new Set<string>();
  for (const [w, count] of perWeek) if (count >= target) ok.add(w);
  return ok;
}

function weeklyCurrentStreak(ok: Set<string>, today: string): number {
  let cursor = mondayOf(today);
  if (!ok.has(cursor)) cursor = shiftISO(cursor, -7);
  let streak = 0;
  while (ok.has(cursor)) {
    streak += 1;
    cursor = shiftISO(cursor, -7);
  }
  return streak;
}

function weeklyBestStreak(ok: Set<string>): number {
  const sorted = [...ok].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const w of sorted) {
    run = prev && shiftISO(prev, 7) === w ? run + 1 : 1;
    best = Math.max(best, run);
    prev = w;
  }
  return best;
}

export interface StreakInfo {
  current: number;
  best: number;
  /** "days" for daily habits, "weeks" for weekly. */
  unit: "days" | "weeks";
}

export function habitStreak(habit: Habit, logs: HabitLog[], today = todayISO()): StreakInfo {
  const dates = logDatesFor(habit.id, logs);
  if (habit.frequency === "daily") {
    return {
      current: dailyCurrentStreak(dates, today),
      best: dailyBestStreak(dates),
      unit: "days",
    };
  }
  const ok = weeklySucceededWeeks(dates, habit.weeklyTarget);
  return {
    current: weeklyCurrentStreak(ok, today),
    best: weeklyBestStreak(ok),
    unit: "weeks",
  };
}

import type { HabitLog, Quest } from "@/types";
import { todayISO } from "./util";
import { shiftISO } from "./habits";

export interface DayXp {
  date: string;
  /** Short weekday label, e.g. "Mon". */
  label: string;
  xp: number;
}

export interface WeeklyPulse {
  /** XP earned on each of the last 7 days (oldest → today). */
  days: DayXp[];
  xpThisWeek: number;
  questsCompleted: number;
  /** 0..1 completion rate of quests scheduled in the last 7 days. */
  completionRate: number;
  best: DayXp | null;
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function labelFor(iso: string): string {
  return WEEKDAY[new Date(`${iso}T00:00:00`).getDay()];
}

/** Aggregate the last 7 days of quest completions and habit logs. */
export function weeklyPulse(
  quests: Quest[],
  habitLogs: HabitLog[],
  today = todayISO(),
): WeeklyPulse {
  const window: string[] = [];
  for (let i = 6; i >= 0; i--) window.push(shiftISO(today, -i));
  const inWindow = new Set(window);

  const perDay = new Map<string, number>(window.map((d) => [d, 0]));

  let questsCompleted = 0;
  for (const q of quests) {
    if (q.status !== "done" || !q.completedAt) continue;
    const d = q.completedAt.slice(0, 10);
    if (!inWindow.has(d)) continue;
    perDay.set(d, (perDay.get(d) ?? 0) + q.xp);
    questsCompleted += 1;
  }
  for (const l of habitLogs) {
    if (!inWindow.has(l.date)) continue;
    perDay.set(l.date, (perDay.get(l.date) ?? 0) + l.xp);
  }

  const days: DayXp[] = window.map((date) => ({
    date,
    label: labelFor(date),
    xp: perDay.get(date) ?? 0,
  }));

  // Completion rate: quests scheduled within the window.
  const scheduled = quests.filter((q) => inWindow.has(q.scheduledFor));
  const scheduledDone = scheduled.filter((q) => q.status === "done").length;
  const completionRate = scheduled.length ? scheduledDone / scheduled.length : 0;

  const xpThisWeek = days.reduce((s, d) => s + d.xp, 0);
  const best = days.reduce<DayXp | null>(
    (b, d) => (d.xp > 0 && (!b || d.xp > b.xp) ? d : b),
    null,
  );

  return { days, xpThisWeek, questsCompleted, completionRate, best };
}

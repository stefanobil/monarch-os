import { describe, it, expect } from "vitest";
import type { Habit, HabitLog } from "@/types";
import {
  shiftISO,
  mondayOf,
  loggedToday,
  weekCompletions,
  isDueToday,
  habitStreak,
} from "./habits";

const daily: Habit = {
  id: "h1",
  name: "Train",
  frequency: "daily",
  weeklyTarget: 1,
  attribute: "body",
  goalId: null,
  xp: 30,
  createdAt: "2026-01-01T00:00:00Z",
};

const weekly: Habit = { ...daily, id: "h2", frequency: "weekly", weeklyTarget: 4 };

function log(habitId: string, date: string): HabitLog {
  return { id: `${habitId}-${date}`, habitId, date, xp: 30 };
}

describe("date helpers", () => {
  it("shiftISO moves across month boundaries", () => {
    expect(shiftISO("2026-01-31", 1)).toBe("2026-02-01");
    expect(shiftISO("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("mondayOf returns the Monday of the week", () => {
    // 2026-08-08 is a Saturday -> Monday is 2026-08-03
    expect(mondayOf("2026-08-08")).toBe("2026-08-03");
    expect(mondayOf("2026-08-03")).toBe("2026-08-03");
  });
});

describe("daily habit streaks", () => {
  const today = "2026-08-08";
  it("counts consecutive days ending today", () => {
    const logs = [log("h1", "2026-08-06"), log("h1", "2026-08-07"), log("h1", "2026-08-08")];
    expect(habitStreak(daily, logs, today).current).toBe(3);
  });

  it("stays alive when today is not yet done but yesterday was", () => {
    const logs = [log("h1", "2026-08-06"), log("h1", "2026-08-07")];
    // today (08) not logged, but 07 is -> streak still 2, not 0
    expect(habitStreak(daily, logs, today).current).toBe(2);
    expect(isDueToday(daily, logs, today)).toBe(true);
  });

  it("breaks when a day was missed", () => {
    const logs = [log("h1", "2026-08-04"), log("h1", "2026-08-05"), log("h1", "2026-08-08")];
    // gap on 06/07 -> current streak is just today
    expect(habitStreak(daily, logs, today).current).toBe(1);
  });

  it("computes the best streak across history", () => {
    const logs = [
      log("h1", "2026-07-01"),
      log("h1", "2026-07-02"),
      log("h1", "2026-07-03"),
      log("h1", "2026-07-04"),
      log("h1", "2026-08-08"),
    ];
    expect(habitStreak(daily, logs, today).best).toBe(4);
  });

  it("is not due once logged today", () => {
    const logs = [log("h1", today)];
    expect(loggedToday(daily, logs, today)).toBe(true);
    expect(isDueToday(daily, logs, today)).toBe(false);
  });
});

describe("weekly habit streaks", () => {
  const today = "2026-08-08"; // week of Mon 2026-08-03
  it("counts a week as met when target completions reached", () => {
    const logs = [
      log("h2", "2026-08-03"),
      log("h2", "2026-08-04"),
      log("h2", "2026-08-05"),
      log("h2", "2026-08-06"),
    ];
    expect(weekCompletions(weekly, logs, today)).toBe(4);
    expect(habitStreak(weekly, logs, today).current).toBe(1);
    // hit target this week -> no longer due today
    expect(isDueToday(weekly, logs, today)).toBe(false);
  });

  it("is still due when weekly target not met", () => {
    const logs = [log("h2", "2026-08-03"), log("h2", "2026-08-04")];
    expect(isDueToday(weekly, logs, today)).toBe(true);
  });

  it("chains consecutive successful weeks", () => {
    const prevWeek = ["2026-07-27", "2026-07-28", "2026-07-29", "2026-07-30"];
    const thisWeek = ["2026-08-03", "2026-08-04", "2026-08-05", "2026-08-06"];
    const logs = [...prevWeek, ...thisWeek].map((d) => log("h2", d));
    expect(habitStreak(weekly, logs, today).current).toBe(2);
  });
});

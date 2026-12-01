import { describe, it, expect } from "vitest";
import type { HabitLog, Quest } from "@/types";
import { collectActivityDates, activeDayStreak, bestActiveDayStreak } from "./streak";

const today = "2026-08-08";

function q(partial: Partial<Quest>): Quest {
  return {
    id: Math.random().toString(36),
    title: "q",
    goalId: null,
    attribute: "discipline",
    difficulty: "medium",
    xp: 35,
    status: "active",
    scheduledFor: today,
    createdAt: "2026-08-01T00:00:00Z",
    completedAt: null,
    ...partial,
  };
}
const log = (date: string): HabitLog => ({ id: date, habitId: "h", date, xp: 30 });

describe("collectActivityDates", () => {
  it("gathers completed-quest days and habit-log days", () => {
    const quests = [
      q({ status: "done", completedAt: "2026-08-08T10:00:00Z" }),
      q({ status: "active" }), // not counted
    ];
    const dates = collectActivityDates(quests, [log("2026-08-07")]);
    expect(dates.has("2026-08-08")).toBe(true);
    expect(dates.has("2026-08-07")).toBe(true);
    expect(dates.size).toBe(2);
  });
});

describe("activeDayStreak", () => {
  it("counts consecutive active days ending today", () => {
    const dates = new Set(["2026-08-06", "2026-08-07", "2026-08-08"]);
    expect(activeDayStreak(dates, today)).toBe(3);
  });

  it("stays alive when today is idle but yesterday was active", () => {
    const dates = new Set(["2026-08-06", "2026-08-07"]);
    expect(activeDayStreak(dates, today)).toBe(2);
  });

  it("is zero when neither today nor yesterday was active", () => {
    const dates = new Set(["2026-08-01"]);
    expect(activeDayStreak(dates, today)).toBe(0);
  });

  it("breaks on a gap", () => {
    const dates = new Set(["2026-08-04", "2026-08-08"]);
    expect(activeDayStreak(dates, today)).toBe(1);
  });
});

describe("bestActiveDayStreak", () => {
  it("finds the longest run", () => {
    const dates = new Set(["2026-07-01", "2026-07-02", "2026-07-03", "2026-08-08"]);
    expect(bestActiveDayStreak(dates)).toBe(3);
  });
});

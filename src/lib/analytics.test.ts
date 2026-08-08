import { describe, it, expect } from "vitest";
import type { HabitLog, Quest } from "@/types";
import { weeklyPulse } from "./analytics";

const today = "2026-08-08";

function quest(partial: Partial<Quest>): Quest {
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

describe("weeklyPulse", () => {
  it("returns a 7-day window ending today", () => {
    const p = weeklyPulse([], [], today);
    expect(p.days).toHaveLength(7);
    expect(p.days[6].date).toBe(today);
    expect(p.days[0].date).toBe("2026-08-02");
  });

  it("sums quest XP and habit XP into the right day", () => {
    const quests = [
      quest({ xp: 50, status: "done", completedAt: "2026-08-08T10:00:00Z" }),
      quest({ xp: 20, status: "done", completedAt: "2026-08-07T10:00:00Z" }),
    ];
    const logs: HabitLog[] = [{ id: "l1", habitId: "h", date: "2026-08-08", xp: 30 }];
    const p = weeklyPulse(quests, logs, today);
    expect(p.days[6].xp).toBe(80); // 50 quest + 30 habit
    expect(p.days[5].xp).toBe(20);
    expect(p.xpThisWeek).toBe(100);
    expect(p.questsCompleted).toBe(2);
    expect(p.best?.date).toBe("2026-08-08");
  });

  it("ignores completions outside the 7-day window", () => {
    const quests = [quest({ xp: 999, status: "done", completedAt: "2026-07-01T10:00:00Z" })];
    const p = weeklyPulse(quests, [], today);
    expect(p.xpThisWeek).toBe(0);
    expect(p.questsCompleted).toBe(0);
  });

  it("computes completion rate over scheduled quests in-window", () => {
    const quests = [
      quest({ scheduledFor: "2026-08-08", status: "done", completedAt: "2026-08-08T00:00:00Z" }),
      quest({ scheduledFor: "2026-08-08", status: "active" }),
      quest({ scheduledFor: "2026-08-07", status: "done", completedAt: "2026-08-07T00:00:00Z" }),
      quest({ scheduledFor: "2026-08-07", status: "active" }),
    ];
    const p = weeklyPulse(quests, [], today);
    expect(p.completionRate).toBeCloseTo(0.5, 5);
  });

  it("has zero completion rate when nothing is scheduled", () => {
    expect(weeklyPulse([], [], today).completionRate).toBe(0);
  });
});

import { describe, it, expect } from "vitest";
import type { Boss, BossMilestone } from "@/types";
import { bossMaxHp, bossRemainingHp, bossProgress, isBossDefeated } from "./boss";

function m(hp: number, done: boolean): BossMilestone {
  return { id: Math.random().toString(36), label: "m", hp, done };
}
function boss(milestones: BossMilestone[]): Boss {
  return {
    id: "b1",
    title: "Build $5K/mo",
    goalId: null,
    attribute: "wealth",
    milestones,
    createdAt: "2026-01-01T00:00:00Z",
  };
}

describe("boss HP", () => {
  it("sums max HP from milestones", () => {
    expect(bossMaxHp(boss([m(100, false), m(200, false), m(300, true)]))).toBe(600);
  });

  it("counts only undone milestones as remaining HP", () => {
    const b = boss([m(100, true), m(200, false), m(300, false)]);
    expect(bossRemainingHp(b)).toBe(500);
  });

  it("computes damage progress", () => {
    const b = boss([m(100, true), m(300, false)]);
    expect(bossProgress(b)).toBeCloseTo(0.25, 5); // 100 of 400 dealt
  });

  it("treats an empty boss as 0 progress and not defeated", () => {
    const b = boss([]);
    expect(bossProgress(b)).toBe(0);
    expect(isBossDefeated(b)).toBe(false);
  });

  it("is defeated only when all milestones are done", () => {
    expect(isBossDefeated(boss([m(100, true), m(200, true)]))).toBe(true);
    expect(isBossDefeated(boss([m(100, true), m(200, false)]))).toBe(false);
  });
});

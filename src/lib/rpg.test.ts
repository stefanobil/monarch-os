import { describe, it, expect } from "vitest";
import { computeShadows, unlockedShadowCount } from "./shadows";
import { evaluateAchievements, unlockedAchievementCount } from "./achievements";
import type { AttributeKey } from "@/types";
import { totalXpForLevel } from "./xp";

function attrs(partial: Partial<Record<AttributeKey, number>>): Record<AttributeKey, number> {
  return {
    body: 0,
    mind: 0,
    wealth: 0,
    creation: 0,
    discipline: 0,
    aura: 0,
    ...partial,
  };
}

describe("shadows", () => {
  it("locks all shadows at zero XP", () => {
    expect(unlockedShadowCount(attrs({}))).toBe(0);
  });

  it("unlocks a tier-1 shadow when its attribute hits level 5", () => {
    const xpForL5 = totalXpForLevel(5);
    const shadows = computeShadows(attrs({ body: xpForL5 }));
    const vanguard = shadows.find((s) => s.def.id === "vanguard");
    const titan = shadows.find((s) => s.def.id === "titan");
    expect(vanguard?.unlocked).toBe(true); // minLevel 5
    expect(titan?.unlocked).toBe(false); // minLevel 15
  });

  it("unlocks both tiers once the attribute reaches level 15", () => {
    const shadows = computeShadows(attrs({ mind: totalXpForLevel(15) }));
    expect(shadows.filter((s) => s.def.attribute === "mind" && s.unlocked)).toHaveLength(2);
  });
});

describe("achievements", () => {
  const base = {
    questsCompleted: 0,
    totalXp: 0,
    level: 1,
    goalsCreated: 0,
    bestHabitStreak: 0,
    bossesDefeated: 0,
    shadowsUnlocked: 0,
  };

  it("unlocks First Blood after one quest", () => {
    const list = evaluateAchievements({ ...base, questsCompleted: 1 });
    expect(list.find((a) => a.def.id === "first_blood")?.unlocked).toBe(true);
    expect(list.find((a) => a.def.id === "relentless")?.unlocked).toBe(false);
  });

  it("reports fractional progress toward a target", () => {
    const list = evaluateAchievements({ ...base, totalXp: 500 });
    const centurion = list.find((a) => a.def.id === "centurion");
    expect(centurion?.progress).toBeCloseTo(0.5, 5);
    expect(centurion?.unlocked).toBe(false);
  });

  it("counts unlocked achievements", () => {
    const stats = { ...base, questsCompleted: 10, level: 5 };
    // first_blood, relentless, ascendant => 3
    expect(unlockedAchievementCount(stats)).toBe(3);
  });
});

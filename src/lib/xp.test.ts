import { describe, it, expect } from "vitest";
import {
  totalXpForLevel,
  levelForXp,
  rankForLevel,
  getLevelProgress,
  nextRank,
} from "./xp";

describe("totalXpForLevel", () => {
  it("matches the reference progression curve", () => {
    expect(totalXpForLevel(1)).toBe(0);
    expect(totalXpForLevel(2)).toBe(100);
    expect(totalXpForLevel(3)).toBe(250);
    expect(totalXpForLevel(4)).toBe(450);
    expect(totalXpForLevel(5)).toBe(700);
    expect(totalXpForLevel(6)).toBe(1000);
  });

  it("is strictly increasing (harder each level)", () => {
    for (let l = 1; l < 200; l++) {
      expect(totalXpForLevel(l + 1)).toBeGreaterThan(totalXpForLevel(l));
    }
  });
});

describe("levelForXp", () => {
  it("returns level 1 for zero / negative XP", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(-500)).toBe(1);
    expect(levelForXp(99)).toBe(1);
  });

  it("lands exactly on level boundaries", () => {
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(250)).toBe(3);
    expect(levelForXp(450)).toBe(4);
    expect(levelForXp(1000)).toBe(6);
  });

  it("stays on the lower level just below a boundary", () => {
    expect(levelForXp(249)).toBe(2);
    expect(levelForXp(449)).toBe(3);
  });

  it("is the inverse of totalXpForLevel across a wide range", () => {
    for (let l = 1; l <= 150; l++) {
      const floor = totalXpForLevel(l);
      expect(levelForXp(floor)).toBe(l);
      expect(levelForXp(floor + 1)).toBe(l);
      expect(levelForXp(totalXpForLevel(l + 1) - 1)).toBe(l);
    }
  });
});

describe("rankForLevel", () => {
  it("maps levels to escalating ranks", () => {
    expect(rankForLevel(1)).toBe("E");
    expect(rankForLevel(4)).toBe("E");
    expect(rankForLevel(5)).toBe("D");
    expect(rankForLevel(10)).toBe("C");
    expect(rankForLevel(17)).toBe("B");
    expect(rankForLevel(25)).toBe("A");
    expect(rankForLevel(35)).toBe("S");
    expect(rankForLevel(50)).toBe("SS");
    expect(rankForLevel(70)).toBe("SSS");
    expect(rankForLevel(100)).toBe("MONARCH");
    expect(rankForLevel(999)).toBe("MONARCH");
  });
});

describe("getLevelProgress", () => {
  it("computes progress inside a level", () => {
    // 175 XP: level 2 (floor 100), span to level 3 is 150, so 75/150 = 0.5
    const p = getLevelProgress(175);
    expect(p.level).toBe(2);
    expect(p.rank).toBe("E");
    expect(p.xpIntoLevel).toBe(75);
    expect(p.xpForThisLevel).toBe(150);
    expect(p.xpToNext).toBe(75);
    expect(p.progress).toBeCloseTo(0.5, 5);
  });

  it("floors fractional XP and never goes below level 1", () => {
    const p = getLevelProgress(0);
    expect(p.level).toBe(1);
    expect(p.progress).toBeGreaterThanOrEqual(0);
    expect(p.progress).toBeLessThanOrEqual(1);
  });
});

describe("nextRank", () => {
  it("points to the next rank and the level it unlocks at", () => {
    expect(nextRank(1)).toEqual({ rank: "D", atLevel: 5 });
    expect(nextRank(35)).toEqual({ rank: "SS", atLevel: 50 });
  });

  it("returns null at MONARCH", () => {
    expect(nextRank(120)).toBeNull();
  });
});

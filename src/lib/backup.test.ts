import { describe, it, expect } from "vitest";
import { validateState, backupFilename } from "./backup";

const valid = {
  profile: { id: "u1", name: "Rex", totalXp: 450, createdAt: "2026-01-01T00:00:00Z" },
  goals: [{ id: "g1" }],
  quests: [{ id: "q1" }],
  habits: [],
  habitLogs: [],
  bosses: [],
  attributes: { body: 100, mind: 0, wealth: 50, creation: 0, discipline: 0, aura: 0 },
  dailyXpTarget: 120,
};

describe("validateState", () => {
  it("accepts and normalizes a well-formed backup", () => {
    const s = validateState(valid);
    expect(s).not.toBeNull();
    expect(s?.profile.name).toBe("Rex");
    expect(s?.profile.totalXp).toBe(450);
    expect(s?.attributes.body).toBe(100);
    expect(s?.dailyXpTarget).toBe(120);
    expect(s?.goals).toHaveLength(1);
  });

  it("rejects non-objects and missing profile", () => {
    expect(validateState(null)).toBeNull();
    expect(validateState("nope")).toBeNull();
    expect(validateState({})).toBeNull();
    expect(validateState({ profile: { name: "x" } })).toBeNull(); // no numeric totalXp
  });

  it("fills missing collections and attributes with safe defaults", () => {
    const s = validateState({ profile: { totalXp: 0 } });
    expect(s).not.toBeNull();
    expect(s?.goals).toEqual([]);
    expect(s?.bosses).toEqual([]);
    expect(s?.attributes.wealth).toBe(0);
    expect(s?.dailyXpTarget).toBe(100);
  });

  it("coerces invalid attribute values to 0 and clamps negative XP", () => {
    const s = validateState({
      profile: { totalXp: -50 },
      attributes: { body: "lots", mind: -10 },
    });
    expect(s?.profile.totalXp).toBe(0);
    expect(s?.attributes.body).toBe(0);
    expect(s?.attributes.mind).toBe(0);
  });
});

describe("backupFilename", () => {
  it("builds a dated filename", () => {
    expect(backupFilename(new Date("2026-08-08T12:00:00"))).toBe("monarch-os-backup-2026-08-08.json");
  });
});

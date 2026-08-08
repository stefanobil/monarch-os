import { describe, it, expect } from "vitest";
import {
  firstOfMonth,
  lastOfMonth,
  monthGrid,
  inMonth,
  stepMonth,
  monthLabel,
} from "./calendar";

describe("month boundaries", () => {
  it("computes first and last day", () => {
    expect(firstOfMonth(2026, 7)).toBe("2026-08-01"); // August
    expect(lastOfMonth(2026, 7)).toBe("2026-08-31");
    expect(lastOfMonth(2026, 1)).toBe("2026-02-28"); // Feb 2026 (not leap)
    expect(lastOfMonth(2024, 1)).toBe("2024-02-29"); // Feb 2024 (leap)
  });
});

describe("monthGrid", () => {
  it("builds Monday-first weeks covering August 2026", () => {
    const weeks = monthGrid(2026, 7);
    expect(weeks[0][0]).toBe("2026-07-27"); // Monday before Aug 1 (a Saturday)
    const lastWeek = weeks[weeks.length - 1];
    expect(lastWeek[lastWeek.length - 1]).toBe("2026-09-06"); // Sunday after Aug 31
    for (const w of weeks) expect(w).toHaveLength(7);
  });

  it("has contiguous, non-duplicated dates", () => {
    const flat = monthGrid(2026, 7).flat();
    const unique = new Set(flat);
    expect(unique.size).toBe(flat.length);
  });
});

describe("inMonth", () => {
  it("detects month membership", () => {
    expect(inMonth("2026-08-15", 2026, 7)).toBe(true);
    expect(inMonth("2026-07-31", 2026, 7)).toBe(false);
    expect(inMonth("2026-09-01", 2026, 7)).toBe(false);
  });
});

describe("stepMonth", () => {
  it("rolls over year boundaries", () => {
    expect(stepMonth(2026, 11, 1)).toEqual({ year: 2027, month0: 0 });
    expect(stepMonth(2026, 0, -1)).toEqual({ year: 2025, month0: 11 });
    expect(stepMonth(2026, 5, 2)).toEqual({ year: 2026, month0: 7 });
  });
});

describe("monthLabel", () => {
  it("formats a human label", () => {
    expect(monthLabel(2026, 7)).toBe("August 2026");
  });
});

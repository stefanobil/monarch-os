import { describe, it, expect } from "vitest";
import { decomposeGoal, extractMetric } from "./decompose";

describe("extractMetric", () => {
  it("extracts money metrics", () => {
    expect(extractMetric("Build a $5,000/month business")).toBe("$5,000/month");
  });
  it("extracts quantity metrics", () => {
    expect(extractMetric("Read 12 books this year")).toBe("12 books");
    expect(extractMetric("Gain 8kg of muscle")).toBe("8kg");
  });
  it("returns undefined when there is no metric", () => {
    expect(extractMetric("Become more disciplined")).toBeUndefined();
  });
});

describe("decomposeGoal", () => {
  it("routes a money goal to the wealth attribute", () => {
    const d = decomposeGoal("Build a $5,000/month business");
    expect(d.attribute).toBe("wealth");
    expect(d.metric).toBe("$5,000/month");
    expect(d.quests.length).toBeGreaterThan(0);
    expect(d.quests.every((q) => q.attribute === "wealth")).toBe(true);
  });

  it("routes a fitness goal to the body attribute", () => {
    expect(decomposeGoal("Gain 8kg of muscle").attribute).toBe("body");
    expect(decomposeGoal("Get in shape").attribute).toBe("body");
  });

  it("routes a reading goal to the mind attribute", () => {
    expect(decomposeGoal("Read 12 books this year").attribute).toBe("mind");
  });

  it("falls back to discipline for unclassifiable goals", () => {
    expect(decomposeGoal("Fix my life").attribute).toBe("discipline");
  });

  it("never returns an unrealistic workload", () => {
    const d = decomposeGoal("Build a business and get rich");
    expect(d.quests.length).toBeLessThanOrEqual(5);
  });
});

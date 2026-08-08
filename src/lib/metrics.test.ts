import { describe, it, expect } from "vitest";
import { bmi, bmiCategory, weightToGoal } from "./metrics";

describe("bmi", () => {
  it("computes BMI to one decimal", () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmi(90, 180)).toBe(27.8);
  });
  it("returns null for missing or invalid input", () => {
    expect(bmi(undefined, 180)).toBeNull();
    expect(bmi(70, undefined)).toBeNull();
    expect(bmi(0, 180)).toBeNull();
    expect(bmi(70, 0)).toBeNull();
  });
});

describe("bmiCategory", () => {
  it("labels the standard bands", () => {
    expect(bmiCategory(17)).toBe("Underweight");
    expect(bmiCategory(22)).toBe("Healthy");
    expect(bmiCategory(27)).toBe("Overweight");
    expect(bmiCategory(31)).toBe("Obese");
    expect(bmiCategory(null)).toBe("");
  });
});

describe("weightToGoal", () => {
  it("says how much to lose", () => {
    expect(weightToGoal(85, 80)).toEqual({ delta: 5, direction: "lose" });
  });
  it("says how much to gain", () => {
    expect(weightToGoal(70, 78)).toEqual({ delta: 8, direction: "gain" });
  });
  it("detects the target being reached", () => {
    expect(weightToGoal(80, 80)).toEqual({ delta: 0, direction: "reached" });
  });
  it("returns null when data is incomplete", () => {
    expect(weightToGoal(undefined, 80)).toBeNull();
    expect(weightToGoal(80, undefined)).toBeNull();
  });
});

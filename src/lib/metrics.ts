/** Body-metric helpers for the Profile section. Pure and tested. */

/** Body Mass Index, or null if inputs are missing/invalid. */
export function bmi(weightKg?: number, heightCm?: number): number | null {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiCategory(value: number | null): string {
  if (value === null) return "";
  if (value < 18.5) return "Underweight";
  if (value < 25) return "Healthy";
  if (value < 30) return "Overweight";
  return "Obese";
}

export interface WeightGoal {
  /** Absolute kg still to change; 0 when reached. */
  delta: number;
  direction: "lose" | "gain" | "reached";
}

/** How far current weight is from a target — for the "link with goals" view. */
export function weightToGoal(currentKg?: number, targetKg?: number): WeightGoal | null {
  if (!currentKg || !targetKg || currentKg <= 0 || targetKg <= 0) return null;
  const diff = Math.round((currentKg - targetKg) * 10) / 10;
  if (Math.abs(diff) < 0.05) return { delta: 0, direction: "reached" };
  return { delta: Math.abs(diff), direction: diff > 0 ? "lose" : "gain" };
}

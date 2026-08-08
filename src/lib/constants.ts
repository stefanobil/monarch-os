import type { AttributeKey, AttributeMeta, Difficulty } from "@/types";

/**
 * Attribute definitions. Order here is the canonical display order across
 * the Kingdom map, profile, and pickers.
 */
export const ATTRIBUTES: AttributeMeta[] = [
  {
    key: "body",
    label: "Body",
    blurb: "Fitness, strength, health, endurance.",
    color: "#f87171",
    icon: "⚔",
  },
  {
    key: "mind",
    label: "Mind",
    blurb: "Learning, focus, knowledge, strategy.",
    color: "#38bdf8",
    icon: "✦",
  },
  {
    key: "wealth",
    label: "Wealth",
    blurb: "Business, income, sales, career.",
    color: "#34d399",
    icon: "◈",
  },
  {
    key: "creation",
    label: "Creation",
    blurb: "Content, design, writing, building.",
    color: "#fbbf24",
    icon: "✧",
  },
  {
    key: "discipline",
    label: "Discipline",
    blurb: "Consistency, routines, execution.",
    color: "#a78bfa",
    icon: "◆",
  },
  {
    key: "aura",
    label: "Aura",
    blurb: "Communication, confidence, leadership.",
    color: "#f472b6",
    icon: "❖",
  },
];

export const ATTRIBUTE_KEYS: AttributeKey[] = ATTRIBUTES.map((a) => a.key);

export function attributeMeta(key: AttributeKey): AttributeMeta {
  const found = ATTRIBUTES.find((a) => a.key === key);
  if (!found) throw new Error(`Unknown attribute: ${key}`);
  return found;
}

/**
 * XP reward bands per difficulty. Values are defaults; a quest stores its
 * own resolved XP so bands can be tuned without rewriting history.
 */
export const DIFFICULTY: Record<
  Difficulty,
  { label: string; min: number; max: number; defaultXp: number }
> = {
  easy: { label: "Easy", min: 10, max: 25, defaultXp: 15 },
  medium: { label: "Medium", min: 25, max: 50, defaultXp: 35 },
  hard: { label: "Hard", min: 50, max: 100, defaultXp: 75 },
  epic: { label: "Epic", min: 100, max: 250, defaultXp: 150 },
  legendary: { label: "Legendary", min: 250, max: 600, defaultXp: 300 },
};

export const DIFFICULTY_ORDER: Difficulty[] = [
  "easy",
  "medium",
  "hard",
  "epic",
  "legendary",
];

export const HORIZON_LABEL: Record<string, string> = {
  vision: "Life Vision",
  annual: "Annual Goal",
  quarter: "90-Day Goal",
  monthly: "Monthly Goal",
  weekly: "Weekly Quest",
};

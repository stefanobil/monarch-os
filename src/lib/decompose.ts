import type { AttributeKey, Difficulty } from "@/types";
import { DIFFICULTY } from "./constants";

/**
 * Rule-based goal decomposition — the engine behind `/goal`.
 *
 * This is deliberately NOT branded as AI. In Phase 3 the same
 * `decomposeGoal` signature will be backed by a real model with schema
 * validation; today it uses transparent keyword heuristics so the /goal
 * command produces useful, realistic quests with zero external setup.
 *
 * Guiding rule (the /goal principle): every generated quest must plausibly
 * advance the goal, and we cap output to a realistic workload (3–5 quests),
 * never a 20-item dump.
 */

export interface DecomposedQuest {
  title: string;
  difficulty: Difficulty;
  attribute: AttributeKey;
}

export interface Decomposition {
  attribute: AttributeKey;
  /** Detected measurable metric, if the goal text contained one. */
  metric?: string;
  quests: DecomposedQuest[];
}

interface DomainRule {
  attribute: AttributeKey;
  keywords: string[];
  quests: Array<{ title: string; difficulty: Difficulty }>;
}

const RULES: DomainRule[] = [
  {
    attribute: "wealth",
    keywords: [
      "business",
      "revenue",
      "income",
      "money",
      "client",
      "sales",
      "agency",
      "$",
      "€",
      "startup",
      "freelance",
      "salary",
      "invest",
    ],
    quests: [
      { title: "Define your offer in one clear sentence", difficulty: "medium" },
      { title: "List 20 potential prospects or leads", difficulty: "hard" },
      { title: "Reach out to 5 prospects today", difficulty: "hard" },
      { title: "Review your numbers and set this week's target", difficulty: "easy" },
    ],
  },
  {
    attribute: "body",
    keywords: [
      "shape",
      "fit",
      "muscle",
      "weight",
      "gym",
      "run",
      "workout",
      "train",
      "health",
      "strength",
      "kg",
      "lbs",
      "marathon",
      "diet",
    ],
    quests: [
      { title: "Complete a 45–60 min workout", difficulty: "hard" },
      { title: "Hit your protein / nutrition target", difficulty: "medium" },
      { title: "Walk 8,000 steps", difficulty: "easy" },
      { title: "Sleep 7+ hours tonight", difficulty: "easy" },
    ],
  },
  {
    attribute: "mind",
    keywords: [
      "read",
      "book",
      "learn",
      "study",
      "course",
      "language",
      "skill",
      "knowledge",
      "exam",
      "degree",
      "focus",
    ],
    quests: [
      { title: "Study / read for 30 focused minutes", difficulty: "medium" },
      { title: "Take notes on what you learned", difficulty: "easy" },
      { title: "Do one practice exercise or review", difficulty: "medium" },
    ],
  },
  {
    attribute: "creation",
    keywords: [
      "content",
      "write",
      "video",
      "design",
      "art",
      "build",
      "product",
      "app",
      "launch",
      "post",
      "channel",
      "portfolio",
      "music",
    ],
    quests: [
      { title: "Ship one piece of work (draft counts)", difficulty: "hard" },
      { title: "Outline your next 3 creations", difficulty: "medium" },
      { title: "Spend 45 min in deep creative work", difficulty: "medium" },
    ],
  },
  {
    attribute: "aura",
    keywords: [
      "network",
      "speak",
      "confidence",
      "social",
      "lead",
      "communicate",
      "connect",
      "relationship",
      "presentation",
      "public",
    ],
    quests: [
      { title: "Start one meaningful conversation", difficulty: "medium" },
      { title: "Reach out to someone you admire", difficulty: "hard" },
      { title: "Practice your pitch out loud for 10 min", difficulty: "easy" },
    ],
  },
];

const DISCIPLINE_FALLBACK: DomainRule = {
  attribute: "discipline",
  keywords: [],
  quests: [
    { title: "Break this goal into its first 3 concrete steps", difficulty: "medium" },
    { title: "Do the single most important step today", difficulty: "hard" },
    { title: "Schedule time for this goal tomorrow", difficulty: "easy" },
  ],
};

/** Pull a measurable metric like "$5,000", "12 books", "8kg" from free text. */
export function extractMetric(text: string): string | undefined {
  const patterns = [
    /[$€£]\s?\d[\d.,]*\s?(?:\/\s?(?:month|week|year|yr|day|mo))?/i,
    /\d[\d.,]*\s?(?:kg|lbs|km|books?|clients?|leads?|followers?|subscribers?|%|hours?)/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return m[0].trim();
  }
  return undefined;
}

function pickRule(goalText: string): DomainRule {
  const text = goalText.toLowerCase();
  let best: { rule: DomainRule; hits: number } | null = null;
  for (const rule of RULES) {
    const hits = rule.keywords.filter((k) => text.includes(k)).length;
    if (hits > 0 && (!best || hits > best.hits)) best = { rule, hits };
  }
  return best?.rule ?? DISCIPLINE_FALLBACK;
}

/**
 * Decompose a raw goal string into an attribute + a realistic starter set
 * of quests. Never returns more than 5 quests.
 */
export function decomposeGoal(goalText: string): Decomposition {
  const trimmed = goalText.trim();
  const rule = pickRule(trimmed);
  const metric = extractMetric(trimmed);
  const quests: DecomposedQuest[] = rule.quests.slice(0, 5).map((q) => ({
    title: q.title,
    difficulty: q.difficulty,
    attribute: rule.attribute,
  }));
  return { attribute: rule.attribute, metric, quests };
}

/** Resolve the default XP for a difficulty (single source of truth). */
export function xpForDifficulty(difficulty: Difficulty): number {
  return DIFFICULTY[difficulty].defaultXp;
}

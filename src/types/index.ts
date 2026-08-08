/**
 * MONARCH OS — core domain model.
 *
 * The progression spine of the whole product:
 *   VISION → GOALS → QUESTS → TASKS → XP → ATTRIBUTES → LEVELS → RANK
 *
 * Every meaningful entity connects back to a goal (the /goal principle).
 */

/** The six default life attributes ("territories" of the Kingdom). */
export type AttributeKey =
  | "body"
  | "mind"
  | "wealth"
  | "creation"
  | "discipline"
  | "aura";

export interface AttributeMeta {
  key: AttributeKey;
  label: string;
  blurb: string;
  /** Tailwind color token used for accents/bars. */
  color: string;
  icon: string;
}

export type Difficulty = "easy" | "medium" | "hard" | "epic" | "legendary";

export type QuestStatus = "active" | "done" | "skipped";

export type GoalHorizon =
  | "vision"
  | "annual"
  | "quarter"
  | "monthly"
  | "weekly";

/** The user's character. Single local profile in Phase 1. */
export interface Profile {
  id: string;
  name: string;
  avatarSeed: string;
  /** Downscaled profile photo as a data URL, if the user uploaded one. */
  avatarImage?: string;
  /** Emoji avatar, used when no photo is set. */
  avatarEmoji?: string;
  /** "The person I'm becoming" — the identity the whole system serves. */
  identity?: string;
  /** Optional body metrics. Height is static; weight links to Body goals. */
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  /** All-time XP earned. Drives level + rank. */
  totalXp: number;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  horizon: GoalHorizon;
  /** Optional parent goal id — enables the vision→goal hierarchy. */
  parentId: string | null;
  attribute: AttributeKey;
  /** Optional measurable target, e.g. "$5,000/month". */
  metric?: string;
  deadline?: string | null;
  createdAt: string;
  archivedAt?: string | null;
}

/**
 * A Quest is a unit of execution (what the product calls tasks/missions).
 * It always carries an XP reward and an attribute, and usually a goal.
 */
export interface Quest {
  id: string;
  title: string;
  description?: string;
  goalId: string | null;
  attribute: AttributeKey;
  difficulty: Difficulty;
  xp: number;
  status: QuestStatus;
  /** ISO date (YYYY-MM-DD) this quest is scheduled for. */
  scheduledFor: string;
  createdAt: string;
  completedAt?: string | null;
}

export interface AttributeState {
  key: AttributeKey;
  xp: number;
}

export type HabitFrequency = "daily" | "weekly";

/**
 * A recurring commitment. Unlike a quest (a one-off), a habit repeats and
 * accrues a streak. Its whole point is sustainable consistency.
 */
export interface Habit {
  id: string;
  name: string;
  /** Optional context — why this habit matters, or how to do it. */
  note?: string;
  frequency: HabitFrequency;
  /** For weekly habits: target completions per week (1..7). */
  weeklyTarget: number;
  attribute: AttributeKey;
  goalId: string | null;
  xp: number;
  createdAt: string;
  archivedAt?: string | null;
}

/** One completion record. Keyed by local date (YYYY-MM-DD). */
export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  xp: number;
}

/** A milestone of a Boss Battle. Completing it deals `hp` damage to the boss. */
export interface BossMilestone {
  id: string;
  label: string;
  hp: number;
  done: boolean;
}

/**
 * A Boss Battle turns a large goal into a fight: each milestone deals damage,
 * and the boss is defeated when every milestone is done. HP is derived from
 * the milestones so state can never desync.
 */
export interface Boss {
  id: string;
  title: string;
  goalId: string | null;
  attribute: AttributeKey;
  milestones: BossMilestone[];
  createdAt: string;
  defeatedAt?: string | null;
}

/** Persisted application state (the whole save file). */
export interface MonarchState {
  profile: Profile;
  goals: Goal[];
  quests: Quest[];
  habits: Habit[];
  habitLogs: HabitLog[];
  bosses: Boss[];
  attributes: Record<AttributeKey, number>;
  /** Daily XP target used by the Home dashboard progress ring. */
  dailyXpTarget: number;
}

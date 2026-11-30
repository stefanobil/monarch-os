import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AttributeKey,
  Boss,
  Difficulty,
  Goal,
  GoalHorizon,
  Habit,
  HabitFrequency,
  HabitLog,
  MonarchState,
  Profile,
  Quest,
} from "@/types";
import { ATTRIBUTE_KEYS } from "@/lib/constants";
import { decomposeGoal, xpForDifficulty } from "@/lib/decompose";
import { getLevelProgress, levelForXp } from "@/lib/xp";
import { loggedToday } from "@/lib/habits";
import { isBossDefeated } from "@/lib/boss";
import { todayISO, uid } from "@/lib/util";

/** XP awarded for defeating a Boss Battle (legendary-tier reward). */
export const BOSS_DEFEAT_XP = 300;

/** Result returned when completing a quest, so the UI can animate feedback. */
export interface CompletionResult {
  xpGained: number;
  attribute: AttributeKey;
  leveledUp: boolean;
  newLevel: number;
}

interface Actions {
  renameProfile: (name: string) => void;
  /** Patch any subset of editable profile fields (avatar, identity, metrics…). */
  updateProfile: (patch: Partial<Profile>) => void;
  addGoal: (input: {
    title: string;
    horizon?: GoalHorizon;
    attribute?: AttributeKey;
    metric?: string;
    parentId?: string | null;
  }) => Goal;
  /** The /goal command: create a goal and auto-generate its starter quests. */
  runGoalCommand: (text: string, horizon?: GoalHorizon) => {
    goal: Goal;
    questCount: number;
  };
  setGoalHorizon: (goalId: string, horizon: GoalHorizon) => void;
  updateGoal: (
    goalId: string,
    patch: Partial<Pick<Goal, "title" | "attribute" | "metric" | "horizon">>,
  ) => void;
  archiveGoal: (goalId: string) => void;
  addQuest: (input: {
    title: string;
    description?: string;
    attribute: AttributeKey;
    difficulty: Difficulty;
    goalId?: string | null;
    scheduledFor?: string;
  }) => Quest;
  completeQuest: (questId: string) => CompletionResult | null;
  uncompleteQuest: (questId: string) => void;
  deleteQuest: (questId: string) => void;
  /** Edit an active quest. Difficulty/attribute changes are ignored once done. */
  updateQuest: (
    questId: string,
    patch: Partial<Pick<Quest, "title" | "description" | "attribute" | "difficulty" | "scheduledFor">>,
  ) => void;
  /** Move every overdue (past, still-active) quest to today. Returns the count. */
  carryOverdueToToday: () => number;
  addHabit: (input: {
    name: string;
    note?: string;
    frequency: HabitFrequency;
    attribute: AttributeKey;
    difficulty: Difficulty;
    weeklyTarget?: number;
    goalId?: string | null;
  }) => Habit;
  /** Toggle today's completion for a habit. Returns feedback when newly logged. */
  toggleHabitToday: (habitId: string) => CompletionResult | null;
  deleteHabit: (habitId: string) => void;
  updateHabit: (
    habitId: string,
    patch: Partial<Pick<Habit, "name" | "note" | "frequency" | "weeklyTarget" | "attribute">> & {
      difficulty?: Difficulty;
    },
  ) => void;
  addBoss: (input: { title: string; goalId?: string | null; attribute?: AttributeKey }) => Boss;
  addBossMilestone: (bossId: string, label: string, hp: number) => void;
  /** Toggle a milestone. Returns XP feedback when this defeats the boss. */
  toggleBossMilestone: (bossId: string, milestoneId: string) => CompletionResult | null;
  deleteBossMilestone: (bossId: string, milestoneId: string) => void;
  deleteBoss: (bossId: string) => void;
  setDailyTarget: (xp: number) => void;
  /** Replace the entire save file (used by Import). Caller must validate first. */
  replaceState: (state: MonarchState) => void;
  resetAll: () => void;
}

export type Store = MonarchState & Actions;

function emptyAttributes(): Record<AttributeKey, number> {
  return ATTRIBUTE_KEYS.reduce(
    (acc, k) => ({ ...acc, [k]: 0 }),
    {} as Record<AttributeKey, number>,
  );
}

function initialState(): MonarchState {
  return {
    profile: {
      id: uid("usr_"),
      name: "Monarch",
      avatarSeed: uid(),
      totalXp: 0,
      createdAt: new Date().toISOString(),
    },
    goals: [],
    quests: [],
    habits: [],
    habitLogs: [],
    bosses: [],
    attributes: emptyAttributes(),
    dailyXpTarget: 100,
  };
}

/** Shared XP application used by quest completion and habit logging. */
function applyXp(
  s: MonarchState,
  attribute: AttributeKey,
  xp: number,
): Pick<MonarchState, "profile" | "attributes"> {
  return {
    profile: { ...s.profile, totalXp: s.profile.totalXp + xp },
    attributes: { ...s.attributes, [attribute]: s.attributes[attribute] + xp },
  };
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initialState(),

      renameProfile: (name) =>
        set((s) => ({ profile: { ...s.profile, name: name.trim() || "Monarch" } })),

      updateProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),

      addGoal: (input) => {
        const goal: Goal = {
          id: uid("goal_"),
          title: input.title.trim(),
          horizon: input.horizon ?? "quarter",
          parentId: input.parentId ?? null,
          attribute: input.attribute ?? "discipline",
          metric: input.metric,
          deadline: null,
          createdAt: new Date().toISOString(),
          archivedAt: null,
        };
        set((s) => ({ goals: [goal, ...s.goals] }));
        return goal;
      },

      runGoalCommand: (text, horizon = "quarter") => {
        const decomposition = decomposeGoal(text);
        const goal = get().addGoal({
          title: text,
          attribute: decomposition.attribute,
          metric: decomposition.metric,
          horizon,
        });
        const today = todayISO();
        const newQuests: Quest[] = decomposition.quests.map((q) => ({
          id: uid("qst_"),
          title: q.title,
          goalId: goal.id,
          attribute: q.attribute,
          difficulty: q.difficulty,
          xp: xpForDifficulty(q.difficulty),
          status: "active",
          scheduledFor: today,
          createdAt: new Date().toISOString(),
          completedAt: null,
        }));
        set((s) => ({ quests: [...newQuests, ...s.quests] }));
        return { goal, questCount: newQuests.length };
      },

      setGoalHorizon: (goalId, horizon) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === goalId ? { ...g, horizon } : g)),
        })),

      updateGoal: (goalId, patch) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  ...patch,
                  title: patch.title !== undefined ? patch.title.trim() || g.title : g.title,
                  metric:
                    patch.metric !== undefined ? patch.metric.trim() || undefined : g.metric,
                }
              : g,
          ),
        })),

      archiveGoal: (goalId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId ? { ...g, archivedAt: new Date().toISOString() } : g,
          ),
        })),

      addQuest: (input) => {
        const quest: Quest = {
          id: uid("qst_"),
          title: input.title.trim(),
          description: input.description?.trim() || undefined,
          goalId: input.goalId ?? null,
          attribute: input.attribute,
          difficulty: input.difficulty,
          xp: xpForDifficulty(input.difficulty),
          status: "active",
          scheduledFor: input.scheduledFor ?? todayISO(),
          createdAt: new Date().toISOString(),
          completedAt: null,
        };
        set((s) => ({ quests: [quest, ...s.quests] }));
        return quest;
      },

      completeQuest: (questId) => {
        const quest = get().quests.find((q) => q.id === questId);
        if (!quest || quest.status === "done") return null;

        const before = levelForXp(get().profile.totalXp);
        const after = levelForXp(get().profile.totalXp + quest.xp);

        set((s) => ({
          quests: s.quests.map((q) =>
            q.id === questId
              ? { ...q, status: "done", completedAt: new Date().toISOString() }
              : q,
          ),
          profile: { ...s.profile, totalXp: s.profile.totalXp + quest.xp },
          attributes: {
            ...s.attributes,
            [quest.attribute]: s.attributes[quest.attribute] + quest.xp,
          },
        }));

        return {
          xpGained: quest.xp,
          attribute: quest.attribute,
          leveledUp: after > before,
          newLevel: after,
        };
      },

      uncompleteQuest: (questId) => {
        const quest = get().quests.find((q) => q.id === questId);
        if (!quest || quest.status !== "done") return;
        set((s) => ({
          quests: s.quests.map((q) =>
            q.id === questId ? { ...q, status: "active", completedAt: null } : q,
          ),
          profile: {
            ...s.profile,
            totalXp: Math.max(0, s.profile.totalXp - quest.xp),
          },
          attributes: {
            ...s.attributes,
            [quest.attribute]: Math.max(0, s.attributes[quest.attribute] - quest.xp),
          },
        }));
      },

      deleteQuest: (questId) => {
        const quest = get().quests.find((q) => q.id === questId);
        if (!quest) return;
        // Completed quests already contributed XP — roll it back on delete.
        if (quest.status === "done") get().uncompleteQuest(questId);
        set((s) => ({ quests: s.quests.filter((q) => q.id !== questId) }));
      },

      updateQuest: (questId, patch) =>
        set((s) => ({
          quests: s.quests.map((q) => {
            if (q.id !== questId) return q;
            const next: Quest = { ...q };
            if (patch.title !== undefined) next.title = patch.title.trim() || q.title;
            if (patch.description !== undefined)
              next.description = patch.description.trim() || undefined;
            if (patch.scheduledFor !== undefined) next.scheduledFor = patch.scheduledFor;
            // Attribute/difficulty (and the XP they imply) are locked once a
            // quest is done, so edits can never desync earned totals.
            if (q.status !== "done") {
              if (patch.attribute !== undefined) next.attribute = patch.attribute;
              if (patch.difficulty !== undefined) {
                next.difficulty = patch.difficulty;
                next.xp = xpForDifficulty(patch.difficulty);
              }
            }
            return next;
          }),
        })),

      carryOverdueToToday: () => {
        const today = todayISO();
        const overdue = get().quests.filter(
          (q) => q.status === "active" && q.scheduledFor < today,
        );
        if (overdue.length === 0) return 0;
        set((s) => ({
          quests: s.quests.map((q) =>
            q.status === "active" && q.scheduledFor < today
              ? { ...q, scheduledFor: today }
              : q,
          ),
        }));
        return overdue.length;
      },

      addHabit: (input) => {
        const habit: Habit = {
          id: uid("hab_"),
          name: input.name.trim(),
          note: input.note?.trim() || undefined,
          frequency: input.frequency,
          weeklyTarget: Math.min(7, Math.max(1, input.weeklyTarget ?? 4)),
          attribute: input.attribute,
          goalId: input.goalId ?? null,
          xp: xpForDifficulty(input.difficulty),
          createdAt: new Date().toISOString(),
          archivedAt: null,
        };
        set((s) => ({ habits: [habit, ...s.habits] }));
        return habit;
      },

      toggleHabitToday: (habitId) => {
        const habit = get().habits.find((h) => h.id === habitId);
        if (!habit) return null;
        const today = todayISO();

        // Already logged today → undo (remove log, roll back XP).
        if (loggedToday(habit, get().habitLogs, today)) {
          set((s) => ({
            habitLogs: s.habitLogs.filter(
              (l) => !(l.habitId === habitId && l.date === today),
            ),
            profile: { ...s.profile, totalXp: Math.max(0, s.profile.totalXp - habit.xp) },
            attributes: {
              ...s.attributes,
              [habit.attribute]: Math.max(0, s.attributes[habit.attribute] - habit.xp),
            },
          }));
          return null;
        }

        const before = levelForXp(get().profile.totalXp);
        const after = levelForXp(get().profile.totalXp + habit.xp);
        const logEntry: HabitLog = {
          id: uid("hl_"),
          habitId,
          date: today,
          xp: habit.xp,
        };
        set((s) => ({
          habitLogs: [...s.habitLogs, logEntry],
          ...applyXp(s, habit.attribute, habit.xp),
        }));
        return {
          xpGained: habit.xp,
          attribute: habit.attribute,
          leveledUp: after > before,
          newLevel: after,
        };
      },

      deleteHabit: (habitId) =>
        set((s) => ({
          habits: s.habits.filter((h) => h.id !== habitId),
          habitLogs: s.habitLogs.filter((l) => l.habitId !== habitId),
        })),

      updateHabit: (habitId, patch) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== habitId) return h;
            const next: Habit = { ...h };
            if (patch.name !== undefined) next.name = patch.name.trim() || h.name;
            if (patch.note !== undefined) next.note = patch.note.trim() || undefined;
            if (patch.frequency !== undefined) next.frequency = patch.frequency;
            if (patch.weeklyTarget !== undefined)
              next.weeklyTarget = Math.min(7, Math.max(1, patch.weeklyTarget));
            if (patch.attribute !== undefined) next.attribute = patch.attribute;
            // Changing XP only affects future completions; past logs keep theirs.
            if (patch.difficulty !== undefined) next.xp = xpForDifficulty(patch.difficulty);
            return next;
          }),
        })),

      addBoss: (input) => {
        const goal = input.goalId ? get().goals.find((g) => g.id === input.goalId) : undefined;
        const boss: Boss = {
          id: uid("boss_"),
          title: input.title.trim(),
          goalId: input.goalId ?? null,
          attribute: input.attribute ?? goal?.attribute ?? "discipline",
          milestones: [],
          createdAt: new Date().toISOString(),
          defeatedAt: null,
        };
        set((s) => ({ bosses: [boss, ...s.bosses] }));
        return boss;
      },

      addBossMilestone: (bossId, label, hp) =>
        set((s) => ({
          bosses: s.bosses.map((b) =>
            b.id === bossId
              ? {
                  ...b,
                  milestones: [
                    ...b.milestones,
                    {
                      id: uid("bm_"),
                      label: label.trim(),
                      hp: Math.max(10, Math.round(hp)),
                      done: false,
                    },
                  ],
                }
              : b,
          ),
        })),

      toggleBossMilestone: (bossId, milestoneId) => {
        const boss = get().bosses.find((b) => b.id === bossId);
        if (!boss) return null;
        const wasDefeated = isBossDefeated(boss);
        const updated: Boss = {
          ...boss,
          milestones: boss.milestones.map((m) =>
            m.id === milestoneId ? { ...m, done: !m.done } : m,
          ),
        };
        const nowDefeated = isBossDefeated(updated);

        // Defeat transition: award XP once.
        if (!wasDefeated && nowDefeated) {
          updated.defeatedAt = new Date().toISOString();
          const before = levelForXp(get().profile.totalXp);
          const after = levelForXp(get().profile.totalXp + BOSS_DEFEAT_XP);
          set((s) => ({
            bosses: s.bosses.map((b) => (b.id === bossId ? updated : b)),
            ...applyXp(s, boss.attribute, BOSS_DEFEAT_XP),
          }));
          return {
            xpGained: BOSS_DEFEAT_XP,
            attribute: boss.attribute,
            leveledUp: after > before,
            newLevel: after,
          };
        }

        // Un-defeat transition: roll the reward back.
        if (wasDefeated && !nowDefeated) {
          updated.defeatedAt = null;
          set((s) => ({
            bosses: s.bosses.map((b) => (b.id === bossId ? updated : b)),
            profile: {
              ...s.profile,
              totalXp: Math.max(0, s.profile.totalXp - BOSS_DEFEAT_XP),
            },
            attributes: {
              ...s.attributes,
              [boss.attribute]: Math.max(0, s.attributes[boss.attribute] - BOSS_DEFEAT_XP),
            },
          }));
          return null;
        }

        set((s) => ({ bosses: s.bosses.map((b) => (b.id === bossId ? updated : b)) }));
        return null;
      },

      deleteBossMilestone: (bossId, milestoneId) =>
        set((s) => ({
          bosses: s.bosses.map((b) =>
            b.id === bossId
              ? { ...b, milestones: b.milestones.filter((m) => m.id !== milestoneId) }
              : b,
          ),
        })),

      deleteBoss: (bossId) => set((s) => ({ bosses: s.bosses.filter((b) => b.id !== bossId) })),

      setDailyTarget: (xp) =>
        set(() => ({ dailyXpTarget: Math.max(10, Math.round(xp)) })),

      replaceState: (state) => set(() => ({ ...state })),

      resetAll: () => set(() => ({ ...initialState() })),
    }),
    {
      name: "monarch-os:v1",
      version: 3,
    },
  ),
);

/** Derived selector: the current character's level/rank standing. */
export function useLevel() {
  const totalXp = useStore((s) => s.profile.totalXp);
  return getLevelProgress(totalXp);
}

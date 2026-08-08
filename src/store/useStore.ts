import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AttributeKey,
  Difficulty,
  Goal,
  GoalHorizon,
  Habit,
  HabitFrequency,
  HabitLog,
  MonarchState,
  Note,
  Profile,
  Quest,
} from "@/types";
import { ATTRIBUTE_KEYS } from "@/lib/constants";
import { decomposeGoal, xpForDifficulty } from "@/lib/decompose";
import { getLevelProgress, levelForXp } from "@/lib/xp";
import { loggedToday } from "@/lib/habits";
import { todayISO, uid } from "@/lib/util";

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
  addNote: (input: { title?: string; body: string; goalId?: string | null }) => Note;
  updateNote: (id: string, patch: Partial<Pick<Note, "title" | "body" | "goalId">>) => void;
  deleteNote: (id: string) => void;
  setDailyTarget: (xp: number) => void;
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
    notes: [],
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

      addNote: (input) => {
        const now = new Date().toISOString();
        const note: Note = {
          id: uid("note_"),
          title: (input.title ?? "").trim(),
          body: input.body.trim(),
          goalId: input.goalId ?? null,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ notes: [note, ...s.notes] }));
        return note;
      },

      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? {
                  ...n,
                  ...patch,
                  title: patch.title !== undefined ? patch.title.trim() : n.title,
                  body: patch.body !== undefined ? patch.body.trim() : n.body,
                  updatedAt: new Date().toISOString(),
                }
              : n,
          ),
        })),

      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      setDailyTarget: (xp) =>
        set(() => ({ dailyXpTarget: Math.max(10, Math.round(xp)) })),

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

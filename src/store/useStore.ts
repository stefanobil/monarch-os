import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AttributeKey,
  Difficulty,
  Goal,
  GoalHorizon,
  MonarchState,
  Quest,
} from "@/types";
import { ATTRIBUTE_KEYS } from "@/lib/constants";
import { decomposeGoal, xpForDifficulty } from "@/lib/decompose";
import { getLevelProgress, levelForXp } from "@/lib/xp";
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
  addGoal: (input: {
    title: string;
    horizon?: GoalHorizon;
    attribute?: AttributeKey;
    metric?: string;
    parentId?: string | null;
  }) => Goal;
  /** The /goal command: create a goal and auto-generate its starter quests. */
  runGoalCommand: (text: string) => { goal: Goal; questCount: number };
  archiveGoal: (goalId: string) => void;
  addQuest: (input: {
    title: string;
    attribute: AttributeKey;
    difficulty: Difficulty;
    goalId?: string | null;
    scheduledFor?: string;
  }) => Quest;
  completeQuest: (questId: string) => CompletionResult | null;
  uncompleteQuest: (questId: string) => void;
  deleteQuest: (questId: string) => void;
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
    attributes: emptyAttributes(),
    dailyXpTarget: 100,
  };
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...initialState(),

      renameProfile: (name) =>
        set((s) => ({ profile: { ...s.profile, name: name.trim() || "Monarch" } })),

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

      runGoalCommand: (text) => {
        const decomposition = decomposeGoal(text);
        const goal = get().addGoal({
          title: text,
          attribute: decomposition.attribute,
          metric: decomposition.metric,
          horizon: "quarter",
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

      setDailyTarget: (xp) =>
        set(() => ({ dailyXpTarget: Math.max(10, Math.round(xp)) })),

      resetAll: () => set(() => ({ ...initialState() })),
    }),
    {
      name: "monarch-os:v1",
      version: 1,
    },
  ),
);

/** Derived selector: the current character's level/rank standing. */
export function useLevel() {
  const totalXp = useStore((s) => s.profile.totalXp);
  return getLevelProgress(totalXp);
}

import { useMemo, useState } from "react";
import { useStore, useLevel } from "@/store/useStore";
import { ProgressBar, ProgressRing, SectionTitle, EmptyState } from "@/components/ui";
import { RankBadge } from "@/components/RankBadge";
import { QuestCard } from "@/components/QuestCard";
import { GoalCommand } from "@/components/GoalCommand";
import { AddQuest } from "@/components/AddQuest";
import { nextRank } from "@/lib/xp";
import { todayISO } from "@/lib/util";

export function Home() {
  const profile = useStore((s) => s.profile);
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const dailyTarget = useStore((s) => s.dailyXpTarget);
  const level = useLevel();

  const [goalOpen, setGoalOpen] = useState(false);
  const [questOpen, setQuestOpen] = useState(false);

  const today = todayISO();
  const todaysQuests = useMemo(
    () => quests.filter((q) => q.scheduledFor === today),
    [quests, today],
  );
  const activeToday = todaysQuests.filter((q) => q.status !== "done");

  const xpToday = useMemo(
    () =>
      quests
        .filter((q) => q.status === "done" && q.completedAt?.startsWith(today))
        .reduce((sum, q) => sum + q.xp, 0),
    [quests, today],
  );

  const primaryGoal = goals.find((g) => !g.archivedAt);
  const goalTitleOf = (id: string | null) =>
    id ? goals.find((g) => g.id === id)?.title : undefined;
  const nr = nextRank(level.level);

  return (
    <div className="space-y-6">
      {/* WHO AM I? */}
      <header className="flex items-center gap-3">
        <RankBadge rank={level.rank} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-bold">{profile.name}</div>
          <div className="text-xs text-muted">
            Level {level.level} · Rank {level.rank}
            {nr && <span className="text-faint"> · {nr.rank} at Lv {nr.atLevel}</span>}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-primary-soft">{level.totalXp.toLocaleString()}</div>
          <div className="text-[10px] uppercase tracking-wider text-faint">Total XP</div>
        </div>
      </header>

      {/* Level progress */}
      <div className="card p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted">Level {level.level}</span>
          <span className="text-faint">
            {level.xpIntoLevel} / {level.xpForThisLevel} XP · {level.xpToNext} to next
          </span>
        </div>
        <ProgressBar value={level.progress} />
      </div>

      {/* WHAT AM I BUILDING? + daily ring */}
      <div className="card flex items-center gap-4 p-4">
        <ProgressRing value={dailyTarget ? xpToday / dailyTarget : 0} size={104}>
          <div>
            <div className="text-lg font-black leading-none">{xpToday}</div>
            <div className="text-[9px] uppercase tracking-wider text-faint">/ {dailyTarget} XP</div>
          </div>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <div className="label mb-1">Building toward</div>
          {primaryGoal ? (
            <>
              <div className="truncate text-sm font-bold">{primaryGoal.title}</div>
              {primaryGoal.metric && (
                <div className="mt-0.5 text-xs text-success">Target: {primaryGoal.metric}</div>
              )}
            </>
          ) : (
            <div className="text-sm text-muted">No goal yet. Define your first with /goal.</div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => setGoalOpen(true)} className="btn-primary">
          <span className="font-mono">/goal</span> New goal
        </button>
        <button onClick={() => setQuestOpen(true)} className="btn-ghost">
          ⚔ Add quest
        </button>
      </div>

      {/* WHAT SHOULD I DO NOW? */}
      <section>
        <SectionTitle
          action={
            <span className="text-xs text-faint">
              {activeToday.length} left · {todaysQuests.length - activeToday.length} done
            </span>
          }
        >
          Today's Quests
        </SectionTitle>
        {todaysQuests.length === 0 ? (
          <EmptyState
            icon="⚔"
            title="No quests for today"
            subtitle="Define a goal with /goal to auto-generate quests, or add one manually."
            action={
              <button onClick={() => setGoalOpen(true)} className="btn-primary mt-1">
                Start with /goal
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {todaysQuests.map((q) => (
              <QuestCard key={q.id} quest={q} goalTitle={goalTitleOf(q.goalId)} />
            ))}
          </div>
        )}
      </section>

      <GoalCommand open={goalOpen} onClose={() => setGoalOpen(false)} />
      <AddQuest open={questOpen} onClose={() => setQuestOpen(false)} />
    </div>
  );
}

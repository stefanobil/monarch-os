import { useMemo, useState } from "react";
import { useStore, useLevel } from "@/store/useStore";
import { ProgressBar, ProgressRing, SectionTitle, EmptyState } from "@/components/ui";
import { RankBadge } from "@/components/RankBadge";
import { Avatar } from "@/components/Avatar";
import { QuestCard } from "@/components/QuestCard";
import { HabitCard } from "@/components/HabitCard";
import { BossCard } from "@/components/BossCard";
import { WeeklyPulse } from "@/components/WeeklyPulse";
import { GoalCommand } from "@/components/GoalCommand";
import { AddQuest } from "@/components/AddQuest";
import { AddHabit } from "@/components/AddHabit";
import { nextRank } from "@/lib/xp";
import { isDueToday } from "@/lib/habits";
import { isBossDefeated } from "@/lib/boss";
import { collectActivityDates, activeDayStreak } from "@/lib/streak";
import { todayISO } from "@/lib/util";

export function Home() {
  const profile = useStore((s) => s.profile);
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const habits = useStore((s) => s.habits);
  const habitLogs = useStore((s) => s.habitLogs);
  const bosses = useStore((s) => s.bosses);
  const dailyTarget = useStore((s) => s.dailyXpTarget);
  const level = useLevel();

  const [goalOpen, setGoalOpen] = useState(false);
  const [questOpen, setQuestOpen] = useState(false);
  const [habitOpen, setHabitOpen] = useState(false);

  const today = todayISO();
  const todaysQuests = useMemo(
    () => quests.filter((q) => q.scheduledFor === today),
    [quests, today],
  );
  const activeToday = todaysQuests.filter((q) => q.status !== "done");

  const overdueQuests = useMemo(
    () => quests.filter((q) => q.status === "active" && q.scheduledFor < today),
    [quests, today],
  );
  const carryOverdueToToday = useStore((s) => s.carryOverdueToToday);

  const xpToday = useMemo(() => {
    const questXp = quests
      .filter((q) => q.status === "done" && q.completedAt?.startsWith(today))
      .reduce((sum, q) => sum + q.xp, 0);
    const habitXp = habitLogs
      .filter((l) => l.date === today)
      .reduce((sum, l) => sum + l.xp, 0);
    return questXp + habitXp;
  }, [quests, habitLogs, today]);

  const activeHabits = useMemo(() => habits.filter((h) => !h.archivedAt), [habits]);
  const dueHabits = useMemo(
    () => activeHabits.filter((h) => isDueToday(h, habitLogs, today)),
    [activeHabits, habitLogs, today],
  );

  const activeBoss = bosses.find((b) => b.milestones.length > 0 && !isBossDefeated(b));
  const primaryGoal = goals.find((g) => !g.archivedAt);

  const activityDates = useMemo(
    () => collectActivityDates(quests, habitLogs),
    [quests, habitLogs],
  );
  const dayStreak = activeDayStreak(activityDates, today);
  const didSomethingToday = activityDates.has(today);
  const hasDueWork =
    !didSomethingToday &&
    (overdueQuests.length > 0 || activeToday.length > 0 || dueHabits.length > 0);
  const goalTitleOf = (id: string | null) =>
    id ? goals.find((g) => g.id === id)?.title : undefined;
  const nr = nextRank(level.level);

  return (
    <div className="space-y-6">
      {/* WHO AM I? */}
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar profile={profile} size={52} />
            <div className="absolute -bottom-1.5 -right-1.5">
              <RankBadge rank={level.rank} size="sm" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold">{profile.name}</div>
            <div className="text-xs text-muted">
              Level {level.level} · Rank {level.rank}
              {nr && (
                <span className="text-faint">
                  {" "}
                  · {nr.rank} at Lv {nr.atLevel}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-primary-soft">
              {level.totalXp.toLocaleString()}
            </div>
            <div className="text-[10px] uppercase tracking-wider text-faint">Total XP</div>
          </div>
        </div>
        {dayStreak > 0 && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold text-warning">🔥 {dayStreak}-day streak</span>
            <span className="text-faint">· keep it alive</span>
          </div>
        )}
        {profile.identity && (
          <p className="line-clamp-2 rounded-lg border border-border/60 bg-surface/60 px-3 py-2 text-xs italic text-muted">
            “{profile.identity}”
          </p>
        )}
      </header>

      {/* In-app reminder / nudge */}
      {hasDueWork && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
          <span className="text-lg">⚔</span>
          <span className="flex-1 text-ink">
            {dayStreak > 0
              ? `Your ${dayStreak}-day streak is at risk — do one thing today to keep it.`
              : "Your quests await. Complete one to start your streak."}
          </span>
        </div>
      )}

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

      {/* Active Boss Battle */}
      {activeBoss && (
        <section>
          <SectionTitle>Active Boss</SectionTitle>
          <BossCard boss={activeBoss} compact />
        </section>
      )}

      {/* HOW AM I PROGRESSING? */}
      <WeeklyPulse />

      {/* Habits due today */}
      <section>
        <SectionTitle
          action={
            <button onClick={() => setHabitOpen(true)} className="text-xs text-primary-soft">
              + habit
            </button>
          }
        >
          Habits {activeHabits.length > 0 && dueHabits.length === 0 && "· all done ✓"}
        </SectionTitle>
        {activeHabits.length === 0 ? (
          <button
            onClick={() => setHabitOpen(true)}
            className="card w-full px-4 py-3 text-left text-xs text-muted hover:border-primary/40"
          >
            🔥 Build a habit to start a streak. Consistency is how identity is made.
          </button>
        ) : dueHabits.length === 0 ? (
          <div className="card px-4 py-3 text-xs text-muted">
            Every habit is done for today. Consistency compounds. 🔥
          </div>
        ) : (
          <div className="space-y-2">
            {dueHabits.map((h) => (
              <HabitCard key={h.id} habit={h} showDelete={false} />
            ))}
          </div>
        )}
      </section>

      {/* Overdue quests */}
      {overdueQuests.length > 0 && (
        <section>
          <SectionTitle
            action={
              <button onClick={() => carryOverdueToToday()} className="text-xs text-primary-soft">
                Move all to today
              </button>
            }
          >
            <span className="text-danger">⏰ Overdue · {overdueQuests.length}</span>
          </SectionTitle>
          <div className="space-y-2">
            {overdueQuests.map((q) => (
              <QuestCard key={q.id} quest={q} goalTitle={goalTitleOf(q.goalId)} showReschedule />
            ))}
          </div>
        </section>
      )}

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
      <AddHabit open={habitOpen} onClose={() => setHabitOpen(false)} />
    </div>
  );
}

import { useState } from "react";
import { useStore, useLevel } from "@/store/useStore";
import { Avatar } from "@/components/Avatar";
import { ProfileEditor } from "@/components/ProfileEditor";
import { BackupSection } from "@/components/BackupSection";
import { InstallButton } from "@/components/InstallButton";
import { openGuide } from "@/components/Onboarding";
import { SectionTitle } from "@/components/ui";
import { RANKS } from "@/lib/xp";
import { bmi, bmiCategory, weightToGoal } from "@/lib/metrics";
import { habitStreak } from "@/lib/habits";
import { collectActivityDates, activeDayStreak, bestActiveDayStreak } from "@/lib/streak";
import { attributeMeta } from "@/lib/constants";
import { cx } from "@/lib/util";

export function Profile() {
  const profile = useStore((s) => s.profile);
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const habits = useStore((s) => s.habits);
  const habitLogs = useStore((s) => s.habitLogs);
  const setDailyTarget = useStore((s) => s.setDailyTarget);
  const dailyTarget = useStore((s) => s.dailyXpTarget);
  const resetAll = useStore((s) => s.resetAll);
  const level = useLevel();

  const [editOpen, setEditOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const completed = quests.filter((q) => q.status === "done").length;
  const activeGoals = goals.filter((g) => !g.archivedAt);
  const activeHabits = habits.filter((h) => !h.archivedAt);

  const activityDates = collectActivityDates(quests, habitLogs);
  const dayStreak = activeDayStreak(activityDates);
  const bestStreak = bestActiveDayStreak(activityDates);

  const bmiValue = bmi(profile.weightKg, profile.heightCm);
  const weightGoal = weightToGoal(profile.weightKg, profile.targetWeightKg);
  const hasMetrics = profile.heightCm || profile.weightKg || profile.targetWeightKg;

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
        <Avatar profile={profile} size={64} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-black">{profile.name}</div>
          <div className="text-xs text-muted">
            Level {level.level} · Rank {level.rank} · {level.totalXp.toLocaleString()} XP
          </div>
          {dayStreak > 0 && (
            <div className="mt-0.5 text-xs font-bold text-warning">
              🔥 {dayStreak}-day streak{" "}
              <span className="font-normal text-faint">· best {bestStreak}</span>
            </div>
          )}
        </div>
        <button onClick={() => setEditOpen(true)} className="btn-ghost shrink-0 text-xs">
          Edit
        </button>
      </header>

      {/* Identity */}
      <div className="card p-4">
        <div className="label mb-1">The person I'm becoming</div>
        {profile.identity ? (
          <p className="text-sm leading-relaxed text-ink">{profile.identity}</p>
        ) : (
          <button onClick={() => setEditOpen(true)} className="text-sm text-muted hover:text-ink">
            Define your identity — the north star every quest serves. ✍️
          </button>
        )}
      </div>

      {/* Stat summary */}
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Quests done" value={completed} />
        <Stat label="Active goals" value={activeGoals.length} />
        <Stat label="Habits" value={activeHabits.length} />
      </div>

      {/* Body metrics */}
      {hasMetrics && (
        <section>
          <SectionTitle>Body</SectionTitle>
          <div className="card grid grid-cols-2 gap-4 p-4">
            {profile.heightCm && <Metric label="Height" value={`${profile.heightCm} cm`} />}
            {profile.weightKg && <Metric label="Weight" value={`${profile.weightKg} kg`} />}
            {bmiValue !== null && (
              <Metric label="BMI" value={`${bmiValue}`} sub={bmiCategory(bmiValue)} />
            )}
            {weightGoal && (
              <Metric
                label="To target"
                value={
                  weightGoal.direction === "reached"
                    ? "Reached 🎯"
                    : `${weightGoal.delta} kg to ${weightGoal.direction}`
                }
                sub={profile.targetWeightKg ? `target ${profile.targetWeightKg} kg` : undefined}
              />
            )}
          </div>
        </section>
      )}

      {/* Goals summary — link with goals */}
      {activeGoals.length > 0 && (
        <section>
          <SectionTitle>Active goals</SectionTitle>
          <div className="space-y-2">
            {activeGoals.slice(0, 4).map((g) => {
              const meta = attributeMeta(g.attribute);
              return (
                <div
                  key={g.id}
                  className="card flex items-center gap-2 p-3"
                  style={{ borderLeft: `3px solid ${meta.color}` }}
                >
                  <span style={{ color: meta.color }}>{meta.icon}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{g.title}</span>
                  {g.metric && <span className="chip shrink-0 text-success">{g.metric}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Habits summary — habits info provided */}
      {activeHabits.length > 0 && (
        <section>
          <SectionTitle>Habits &amp; streaks</SectionTitle>
          <div className="space-y-2">
            {activeHabits.slice(0, 5).map((h) => {
              const meta = attributeMeta(h.attribute);
              const streak = habitStreak(h, habitLogs);
              return (
                <div key={h.id} className="card flex items-center gap-2 p-3">
                  <span style={{ color: meta.color }}>{meta.icon}</span>
                  <span className="min-w-0 flex-1 truncate text-sm">{h.name}</span>
                  <span
                    className={cx(
                      "text-xs font-bold",
                      streak.current > 0 ? "text-warning" : "text-faint",
                    )}
                  >
                    🔥 {streak.current} {streak.unit}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Rank ladder */}
      <section>
        <SectionTitle>Rank ladder</SectionTitle>
        <div className="card flex flex-wrap items-center justify-between gap-2 p-4">
          {RANKS.map((r) => (
            <div
              key={r}
              className={cx(
                "grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-xs font-black transition-opacity",
                r === level.rank ? "bg-primary text-white shadow-glow-sm" : "bg-elevated text-faint",
              )}
            >
              {r}
            </div>
          ))}
        </div>
      </section>

      {/* Settings */}
      <section className="space-y-4">
        <SectionTitle>Settings</SectionTitle>
        <div className="card p-4">
          <div className="label mb-1.5">Daily XP target ({dailyTarget})</div>
          <input
            type="range"
            min={50}
            max={500}
            step={10}
            value={dailyTarget}
            onChange={(e) => setDailyTarget(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <BackupSection />

        <InstallButton />

        <button onClick={openGuide} className="btn-ghost w-full">
          📖 How to use the app
        </button>

        <div className="card p-4">
          <div className="label mb-2 text-danger">Danger zone</div>
          {confirmReset ? (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                This erases your character, goals, quests, habits, and XP on this device. This
                cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    resetAll();
                    setConfirmReset(false);
                  }}
                  className="btn flex-1 bg-danger text-white"
                >
                  Yes, reset everything
                </button>
                <button onClick={() => setConfirmReset(false)} className="btn-ghost flex-1">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setConfirmReset(true)} className="btn-ghost text-danger">
              Reset all data
            </button>
          )}
        </div>
      </section>

      <p className="pb-2 text-center text-[11px] text-faint">
        MONARCH OS · data saved locally on this device
      </p>

      <ProfileEditor open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-3 text-center">
      <div className="text-xl font-black text-primary-soft">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-faint">{label}</div>
    </div>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-faint">{label}</div>
      <div className="text-sm font-bold">{value}</div>
      {sub && <div className="text-[10px] text-muted">{sub}</div>}
    </div>
  );
}

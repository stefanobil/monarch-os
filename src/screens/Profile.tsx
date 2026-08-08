import { useState } from "react";
import { useStore, useLevel } from "@/store/useStore";
import { RankBadge } from "@/components/RankBadge";
import { SectionTitle } from "@/components/ui";
import { RANKS } from "@/lib/xp";
import { cx } from "@/lib/util";

export function Profile() {
  const profile = useStore((s) => s.profile);
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const renameProfile = useStore((s) => s.renameProfile);
  const setDailyTarget = useStore((s) => s.setDailyTarget);
  const dailyTarget = useStore((s) => s.dailyXpTarget);
  const resetAll = useStore((s) => s.resetAll);
  const level = useLevel();

  const [name, setName] = useState(profile.name);
  const [confirmReset, setConfirmReset] = useState(false);

  const completed = quests.filter((q) => q.status === "done").length;
  const activeGoals = goals.filter((g) => !g.archivedAt).length;

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-4">
        <RankBadge rank={level.rank} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-black">{profile.name}</div>
          <div className="text-xs text-muted">
            Level {level.level} · Rank {level.rank} · {level.totalXp.toLocaleString()} XP
          </div>
        </div>
      </header>

      {/* Stat summary */}
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Quests done" value={completed} />
        <Stat label="Active goals" value={activeGoals} />
        <Stat label="Level" value={level.level} />
      </div>

      {/* Rank ladder */}
      <section>
        <SectionTitle>Rank ladder</SectionTitle>
        <div className="card flex flex-wrap items-center justify-between gap-2 p-4">
          {RANKS.map((r) => (
            <div
              key={r}
              className={cx(
                "grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-xs font-black transition-opacity",
                r === level.rank
                  ? "bg-primary text-white shadow-glow-sm"
                  : "bg-elevated text-faint",
              )}
            >
              {r}
            </div>
          ))}
        </div>
      </section>

      {/* Shadow Army — Phase 4 preview */}
      <section>
        <SectionTitle>Shadow Army</SectionTitle>
        <div className="card grid grid-cols-3 gap-3 p-4">
          {["The Editor", "The Automator", "The Closer"].map((s) => (
            <div key={s} className="flex flex-col items-center gap-1 opacity-50">
              <div className="grid h-12 w-12 place-items-center rounded-xl border border-border bg-void text-lg">
                🔒
              </div>
              <div className="text-[10px] text-faint">{s}</div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] text-faint">
          Unlock Shadows by leveling skills. Arrives in a later phase.
        </p>
      </section>

      {/* Settings */}
      <section className="space-y-4">
        <SectionTitle>Settings</SectionTitle>
        <div className="card space-y-4 p-4">
          <div>
            <div className="label mb-1.5">Character name</div>
            <div className="flex gap-2">
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
              <button onClick={() => renameProfile(name)} className="btn-ghost shrink-0">
                Save
              </button>
            </div>
          </div>

          <div>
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
        </div>

        <div className="card p-4">
          <div className="label mb-2 text-danger">Danger zone</div>
          {confirmReset ? (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                This erases your character, goals, quests, and XP on this device. This cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    resetAll();
                    setConfirmReset(false);
                  }}
                  className="btn bg-danger text-white flex-1"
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

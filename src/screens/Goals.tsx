import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { SectionTitle, EmptyState, ProgressBar } from "@/components/ui";
import { GoalCommand } from "@/components/GoalCommand";
import { GoalEditor } from "@/components/GoalEditor";
import { BossCard } from "@/components/BossCard";
import { AddBoss } from "@/components/AddBoss";
import { attributeMeta, HORIZON_LABEL } from "@/lib/constants";
import type { Goal, GoalHorizon } from "@/types";

const HORIZON_ORDER: GoalHorizon[] = ["vision", "annual", "quarter", "monthly", "weekly"];

export function Goals() {
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);
  const quests = useStore((s) => s.quests);
  const bosses = useStore((s) => s.bosses);
  const archiveGoal = useStore((s) => s.archiveGoal);
  const setGoalHorizon = useStore((s) => s.setGoalHorizon);
  const [goalOpen, setGoalOpen] = useState(false);
  const [bossOpen, setBossOpen] = useState(false);

  const grouped = useMemo(
    () =>
      HORIZON_ORDER.map((h) => ({
        horizon: h,
        goals: goals.filter((g) => g.horizon === h),
      })).filter((group) => group.goals.length > 0),
    [goals],
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-black tracking-tight">Goals</h1>
        <p className="text-xs text-muted">
          Vision → Goals → Quests. Every quest ladders up to here.
        </p>
      </header>

      <button onClick={() => setGoalOpen(true)} className="btn-primary w-full">
        <span className="font-mono">/goal</span> Define a new objective
      </button>

      {/* Boss Battles — turn epic goals into fights */}
      <section>
        <SectionTitle
          action={
            <button onClick={() => setBossOpen(true)} className="text-xs text-danger">
              ☠ New boss
            </button>
          }
        >
          Boss Battles
        </SectionTitle>
        {bosses.length === 0 ? (
          <button
            onClick={() => setBossOpen(true)}
            className="card w-full px-4 py-3 text-left text-xs text-muted hover:border-danger/40"
          >
            ☠ Turn a huge goal into a Boss Battle — break it into milestones and grind its HP to zero.
          </button>
        ) : (
          <div className="space-y-3">
            {bosses.map((b) => (
              <BossCard key={b.id} boss={b} />
            ))}
          </div>
        )}
      </section>

      {goals.length === 0 ? (
        <EmptyState
          icon="⌖"
          title="No goals yet"
          subtitle="Your kingdom starts with a single objective. Use /goal to define one and get an instant roadmap."
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.horizon}>
              <SectionTitle>
                {HORIZON_LABEL[group.horizon]} · {group.goals.length}
              </SectionTitle>
              <div className="space-y-3">
                {group.goals.map((g) => (
                  <GoalRow
                    key={g.id}
                    goal={g}
                    quests={quests}
                    onArchive={() => archiveGoal(g.id)}
                    onHorizon={(h) => setGoalHorizon(g.id, h)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <GoalCommand open={goalOpen} onClose={() => setGoalOpen(false)} />
      <AddBoss open={bossOpen} onClose={() => setBossOpen(false)} />
    </div>
  );
}

function GoalRow({
  goal,
  quests,
  onArchive,
  onHorizon,
}: {
  goal: Goal;
  quests: ReturnType<typeof useStore.getState>["quests"];
  onArchive: () => void;
  onHorizon: (h: GoalHorizon) => void;
}) {
  const meta = attributeMeta(goal.attribute);
  const linked = useMemo(() => quests.filter((q) => q.goalId === goal.id), [quests, goal.id]);
  const done = linked.filter((q) => q.status === "done").length;
  const progress = linked.length ? done / linked.length : 0;
  const [editing, setEditing] = useState(false);

  return (
    <div className="card p-4" style={{ borderLeft: `3px solid ${meta.color}` }}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-bold">{goal.title}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
              {meta.icon} {meta.label}
            </span>
            {goal.metric && <span className="chip text-success">◈ {goal.metric}</span>}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => setEditing(true)} className="text-xs text-faint hover:text-primary-soft">
            edit
          </button>
          <button onClick={onArchive} className="text-xs text-faint hover:text-danger">
            archive
          </button>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex justify-between text-[11px] text-muted">
          <span>Quest progress</span>
          <span>
            {done}/{linked.length}
          </span>
        </div>
        <ProgressBar value={progress} color={meta.color} height={6} />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span className="label">Horizon</span>
        <select
          value={goal.horizon}
          onChange={(e) => onHorizon(e.target.value as GoalHorizon)}
          className="rounded-lg border border-border bg-elevated px-2 py-1 text-xs text-ink outline-none focus:border-primary/60"
        >
          {HORIZON_ORDER.map((h) => (
            <option key={h} value={h}>
              {HORIZON_LABEL[h]}
            </option>
          ))}
        </select>
      </div>

      {editing && <GoalEditor open={editing} goal={goal} onClose={() => setEditing(false)} />}
    </div>
  );
}

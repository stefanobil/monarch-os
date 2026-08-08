import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { SectionTitle, EmptyState, ProgressBar } from "@/components/ui";
import { GoalCommand } from "@/components/GoalCommand";
import { attributeMeta, HORIZON_LABEL } from "@/lib/constants";
import type { Goal } from "@/types";

export function Goals() {
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);
  const quests = useStore((s) => s.quests);
  const archiveGoal = useStore((s) => s.archiveGoal);
  const [goalOpen, setGoalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-black tracking-tight">Goals</h1>
        <p className="text-xs text-muted">Vision → Goals → Quests. Every quest ladders up to here.</p>
      </header>

      <button onClick={() => setGoalOpen(true)} className="btn-primary w-full">
        <span className="font-mono">/goal</span> Define a new objective
      </button>

      <section>
        <SectionTitle>Active goals ({goals.length})</SectionTitle>
        {goals.length === 0 ? (
          <EmptyState
            icon="⌖"
            title="No goals yet"
            subtitle="Your kingdom starts with a single objective. Use /goal to define one and get an instant roadmap."
          />
        ) : (
          <div className="space-y-3">
            {goals.map((g) => (
              <GoalRow key={g.id} goal={g} quests={quests} onArchive={() => archiveGoal(g.id)} />
            ))}
          </div>
        )}
      </section>

      <GoalCommand open={goalOpen} onClose={() => setGoalOpen(false)} />
    </div>
  );
}

function GoalRow({
  goal,
  quests,
  onArchive,
}: {
  goal: Goal;
  quests: ReturnType<typeof useStore.getState>["quests"];
  onArchive: () => void;
}) {
  const meta = attributeMeta(goal.attribute);
  const linked = useMemo(() => quests.filter((q) => q.goalId === goal.id), [quests, goal.id]);
  const done = linked.filter((q) => q.status === "done").length;
  const progress = linked.length ? done / linked.length : 0;

  return (
    <div className="card p-4" style={{ borderLeft: `3px solid ${meta.color}` }}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-bold">{goal.title}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span className="chip">{HORIZON_LABEL[goal.horizon] ?? goal.horizon}</span>
            <span className="chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
              {meta.icon} {meta.label}
            </span>
            {goal.metric && <span className="chip text-success">◈ {goal.metric}</span>}
          </div>
        </div>
        <button onClick={onArchive} className="shrink-0 text-xs text-faint hover:text-danger">
          archive
        </button>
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
    </div>
  );
}

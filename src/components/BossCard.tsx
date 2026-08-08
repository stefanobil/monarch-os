import { useState } from "react";
import type { Boss } from "@/types";
import { useStore } from "@/store/useStore";
import { bossMaxHp, bossRemainingHp, bossProgress, isBossDefeated } from "@/lib/boss";
import { attributeMeta } from "@/lib/constants";
import { celebrate, celebrateBoss } from "./Feedback";
import { cx } from "@/lib/util";

export function BossCard({ boss, compact = false }: { boss: Boss; compact?: boolean }) {
  const toggle = useStore((s) => s.toggleBossMilestone);
  const addMilestone = useStore((s) => s.addBossMilestone);
  const deleteMilestone = useStore((s) => s.deleteBossMilestone);
  const deleteBoss = useStore((s) => s.deleteBoss);

  const [label, setLabel] = useState("");
  const [hp, setHp] = useState(100);

  const meta = attributeMeta(boss.attribute);
  const max = bossMaxHp(boss);
  const remaining = bossRemainingHp(boss);
  const progress = bossProgress(boss);
  const defeated = isBossDefeated(boss);

  const onToggle = (milestoneId: string) => {
    const result = toggle(boss.id, milestoneId);
    if (result) {
      celebrate(result);
      celebrateBoss(boss.title);
    }
  };

  const submitMilestone = () => {
    if (label.trim().length < 2) return;
    addMilestone(boss.id, label, hp);
    setLabel("");
    setHp(100);
  };

  return (
    <div
      className={cx(
        "card overflow-hidden p-4",
        defeated && "opacity-80",
      )}
      style={{ borderTop: `2px solid ${defeated ? "#34d399" : meta.color}` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-lg">{defeated ? "🏆" : "☠"}</span>
            <div className="truncate text-sm font-black uppercase tracking-wide">{boss.title}</div>
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
              {meta.icon} {meta.label}
            </span>
            {defeated && <span className="chip text-success">Defeated</span>}
          </div>
        </div>
        {!compact && (
          <button onClick={() => deleteBoss(boss.id)} className="text-xs text-faint hover:text-danger">
            remove
          </button>
        )}
      </div>

      {/* HP bar */}
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-[11px]">
          <span className="font-semibold text-danger">HP</span>
          <span className="text-muted">
            {remaining} / {max}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${max > 0 ? (remaining / max) * 100 : 0}%`,
              background: "linear-gradient(90deg,#f87171,#ef4444)",
            }}
          />
        </div>
        <div className="mt-1 text-right text-[10px] text-faint">
          {Math.round(progress * 100)}% cleared
        </div>
      </div>

      {/* Milestones */}
      <div className="mt-3 space-y-1.5">
        {boss.milestones.length === 0 && (
          <div className="text-xs text-muted">
            Add milestones below — each deals damage when you complete it.
          </div>
        )}
        {boss.milestones.map((m) => (
          <div key={m.id} className="flex items-center gap-2">
            <button
              onClick={() => onToggle(m.id)}
              aria-label={m.done ? "Undo milestone" : "Complete milestone"}
              className={cx(
                "grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs transition-all active:scale-90",
                m.done
                  ? "border-success/60 bg-success/20 text-success"
                  : "border-border bg-elevated text-transparent hover:border-danger/60",
              )}
            >
              ✓
            </button>
            <span className={cx("min-w-0 flex-1 truncate text-sm", m.done && "text-muted line-through")}>
              {m.label}
            </span>
            <span className="shrink-0 text-xs font-bold text-danger">-{m.hp}</span>
            {!compact && (
              <button
                onClick={() => deleteMilestone(boss.id, m.id)}
                className="shrink-0 text-[10px] text-faint hover:text-danger"
                aria-label="Delete milestone"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add milestone */}
      {!compact && !defeated && (
        <div className="mt-3 flex gap-1.5">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitMilestone()}
            placeholder="New milestone"
            className="input flex-1 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={hp}
            min={10}
            step={10}
            onChange={(e) => setHp(Number(e.target.value))}
            className="input w-16 px-2 py-2 text-center text-sm"
            aria-label="Milestone HP"
          />
          <button onClick={submitMilestone} className="btn-ghost px-3 py-2 text-sm">
            +
          </button>
        </div>
      )}
    </div>
  );
}

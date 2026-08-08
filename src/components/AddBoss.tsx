import { useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import { ATTRIBUTES } from "@/lib/constants";
import type { AttributeKey } from "@/types";
import { cx } from "@/lib/util";

const SUGGESTED = [
  { label: "Define your offer", hp: 100 },
  { label: "Build the landing page", hp: 150 },
  { label: "Contact 50 prospects", hp: 250 },
  { label: "Close your first client", hp: 300 },
];

export function AddBoss({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addBoss = useStore((s) => s.addBoss);
  const addBossMilestone = useStore((s) => s.addBossMilestone);
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);

  const [title, setTitle] = useState("");
  const [attribute, setAttribute] = useState<AttributeKey>("wealth");
  const [goalId, setGoalId] = useState("");
  const [seed, setSeed] = useState(false);

  const submit = () => {
    if (title.trim().length < 2) return;
    const boss = addBoss({ title, goalId: goalId || null, attribute });
    if (seed) SUGGESTED.forEach((m) => addBossMilestone(boss.id, m.label, m.hp));
    setTitle("");
    setGoalId("");
    setSeed(false);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="New Boss Battle">
      <div className="space-y-4">
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="e.g. Build a $5K/month business"
          className="input"
        />

        <div>
          <div className="label mb-2">Attribute</div>
          <div className="grid grid-cols-3 gap-1.5">
            {ATTRIBUTES.map((a) => (
              <button
                key={a.key}
                onClick={() => setAttribute(a.key)}
                className={cx(
                  "rounded-lg border px-2 py-2 text-xs font-semibold transition-colors",
                  attribute === a.key ? "bg-elevated" : "border-border text-muted",
                )}
                style={attribute === a.key ? { borderColor: a.color, color: a.color } : undefined}
              >
                {a.icon} {a.label}
              </button>
            ))}
          </div>
        </div>

        {goals.length > 0 && (
          <div>
            <div className="label mb-2">Link to goal (optional)</div>
            <select
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
              className="input appearance-none"
            >
              <option value="">— No goal —</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={seed}
            onChange={(e) => setSeed(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          Start with 4 suggested milestones
        </label>

        <button onClick={submit} disabled={title.trim().length < 2} className="btn-primary w-full">
          ☠ Summon the Boss
        </button>
      </div>
    </Sheet>
  );
}

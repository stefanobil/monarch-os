import { useEffect, useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import { ATTRIBUTES } from "@/lib/constants";
import type { AttributeKey, Goal } from "@/types";
import { cx } from "@/lib/util";

export function GoalEditor({
  open,
  goal,
  onClose,
}: {
  open: boolean;
  goal: Goal | null;
  onClose: () => void;
}) {
  const updateGoal = useStore((s) => s.updateGoal);
  const [title, setTitle] = useState("");
  const [attribute, setAttribute] = useState<AttributeKey>("discipline");
  const [metric, setMetric] = useState("");

  useEffect(() => {
    setTitle(goal?.title ?? "");
    setAttribute(goal?.attribute ?? "discipline");
    setMetric(goal?.metric ?? "");
  }, [goal, open]);

  const save = () => {
    if (!goal || title.trim().length < 2) return;
    updateGoal(goal.id, { title, attribute, metric });
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Edit goal">
      <div className="space-y-4">
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Goal title"
          className="input"
        />

        <div>
          <div className="label mb-2">Primary attribute</div>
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

        <div>
          <div className="label mb-1.5">Target / metric (optional)</div>
          <input
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            placeholder="e.g. $5,000/month"
            className="input"
          />
        </div>

        <button onClick={save} disabled={title.trim().length < 2} className="btn-primary w-full">
          Save changes
        </button>
      </div>
    </Sheet>
  );
}

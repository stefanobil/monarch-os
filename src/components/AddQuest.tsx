import { useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import { ATTRIBUTES, DIFFICULTY, DIFFICULTY_ORDER } from "@/lib/constants";
import type { AttributeKey, Difficulty } from "@/types";
import { cx, todayISO } from "@/lib/util";

export function AddQuest({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addQuest = useStore((s) => s.addQuest);
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [attribute, setAttribute] = useState<AttributeKey>("discipline");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [goalId, setGoalId] = useState<string>("");
  const [when, setWhen] = useState<"today" | "tomorrow">("today");

  const submit = () => {
    if (title.trim().length < 2) return;
    const d = new Date();
    if (when === "tomorrow") d.setDate(d.getDate() + 1);
    addQuest({
      title,
      description,
      attribute,
      difficulty,
      goalId: goalId || null,
      scheduledFor: todayISO(d),
    });
    setTitle("");
    setDescription("");
    setGoalId("");
    setWhen("today");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="New quest">
      <div className="space-y-4">
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="What will you do?"
          className="input"
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes / details (optional)"
          rows={2}
          className="input resize-none"
        />

        <div>
          <div className="label mb-2">When</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(["today", "tomorrow"] as const).map((w) => (
              <button
                key={w}
                onClick={() => setWhen(w)}
                className={cx(
                  "rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition-colors",
                  when === w
                    ? "border-primary bg-elevated text-primary-soft"
                    : "border-border text-muted",
                )}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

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

        <div>
          <div className="label mb-2">Difficulty</div>
          <div className="grid grid-cols-5 gap-1.5">
            {DIFFICULTY_ORDER.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={cx(
                  "rounded-lg border px-1 py-2 text-[10px] font-semibold transition-colors",
                  difficulty === d
                    ? "border-primary text-primary-soft bg-elevated"
                    : "border-border text-muted",
                )}
              >
                {DIFFICULTY[d].label}
                <div className="text-[9px] text-faint">+{DIFFICULTY[d].defaultXp}</div>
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
              <option value="">— No goal (maintenance) —</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <button onClick={submit} disabled={title.trim().length < 2} className="btn-primary w-full">
          Add quest
        </button>
      </div>
    </Sheet>
  );
}

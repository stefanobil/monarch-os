import { useEffect, useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import { ATTRIBUTES, DIFFICULTY, DIFFICULTY_ORDER } from "@/lib/constants";
import type { AttributeKey, Difficulty, Quest } from "@/types";
import { cx, todayISO } from "@/lib/util";

/** Create a new quest, or edit an existing one when `quest` is provided. */
export function AddQuest({
  open,
  onClose,
  quest = null,
}: {
  open: boolean;
  onClose: () => void;
  quest?: Quest | null;
}) {
  const addQuest = useStore((s) => s.addQuest);
  const updateQuest = useStore((s) => s.updateQuest);
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);
  const isEdit = quest !== null;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [attribute, setAttribute] = useState<AttributeKey>("discipline");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [goalId, setGoalId] = useState<string>("");
  const [when, setWhen] = useState<"today" | "tomorrow">("today");

  useEffect(() => {
    setTitle(quest?.title ?? "");
    setDescription(quest?.description ?? "");
    setAttribute(quest?.attribute ?? "discipline");
    setDifficulty(quest?.difficulty ?? "medium");
    setGoalId(quest?.goalId ?? "");
    setWhen("today");
  }, [quest, open]);

  const submit = () => {
    if (title.trim().length < 2) return;
    if (isEdit && quest) {
      updateQuest(quest.id, { title, description, attribute, difficulty });
    } else {
      const d = new Date();
      if (when === "tomorrow") d.setDate(d.getDate() + 1);
      addQuest({ title, description, attribute, difficulty, goalId: goalId || null, scheduledFor: todayISO(d) });
    }
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={isEdit ? "Edit quest" : "New quest"}>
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

        {!isEdit && (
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
        )}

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

        {!isEdit && goals.length > 0 && (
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
          {isEdit ? "Save changes" : "Add quest"}
        </button>
      </div>
    </Sheet>
  );
}

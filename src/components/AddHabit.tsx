import { useEffect, useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import { ATTRIBUTES, DIFFICULTY, DIFFICULTY_ORDER } from "@/lib/constants";
import type { AttributeKey, Difficulty, Habit, HabitFrequency } from "@/types";
import { cx } from "@/lib/util";

/** Map a habit's stored XP back to the closest difficulty band for editing. */
function difficultyForXp(xp: number): Difficulty {
  const exact = DIFFICULTY_ORDER.find((d) => DIFFICULTY[d].defaultXp === xp);
  if (exact) return exact;
  return DIFFICULTY_ORDER.reduce((best, d) =>
    Math.abs(DIFFICULTY[d].defaultXp - xp) < Math.abs(DIFFICULTY[best].defaultXp - xp) ? d : best,
  );
}

/** Create a new habit, or edit an existing one when `habit` is provided. */
export function AddHabit({
  open,
  onClose,
  habit = null,
}: {
  open: boolean;
  onClose: () => void;
  habit?: Habit | null;
}) {
  const addHabit = useStore((s) => s.addHabit);
  const updateHabit = useStore((s) => s.updateHabit);
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);
  const isEdit = habit !== null;

  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [frequency, setFrequency] = useState<HabitFrequency>("daily");
  const [weeklyTarget, setWeeklyTarget] = useState(4);
  const [attribute, setAttribute] = useState<AttributeKey>("discipline");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [goalId, setGoalId] = useState("");

  useEffect(() => {
    setName(habit?.name ?? "");
    setNote(habit?.note ?? "");
    setFrequency(habit?.frequency ?? "daily");
    setWeeklyTarget(habit?.weeklyTarget ?? 4);
    setAttribute(habit?.attribute ?? "discipline");
    setDifficulty(habit ? difficultyForXp(habit.xp) : "medium");
    setGoalId(habit?.goalId ?? "");
  }, [habit, open]);

  const submit = () => {
    if (name.trim().length < 2) return;
    if (isEdit && habit) {
      updateHabit(habit.id, { name, note, frequency, weeklyTarget, attribute, difficulty });
    } else {
      addHabit({ name, note, frequency, weeklyTarget, attribute, difficulty, goalId: goalId || null });
    }
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={isEdit ? "Edit habit" : "New habit"}>
      <div className="space-y-4">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="e.g. Train, Read, Deep work"
          className="input"
        />

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Why it matters / how to do it (optional)"
          rows={2}
          className="input resize-none"
        />

        <div>
          <div className="label mb-2">Frequency</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(["daily", "weekly"] as HabitFrequency[]).map((f) => (
              <button
                key={f}
                onClick={() => setFrequency(f)}
                className={cx(
                  "rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition-colors",
                  frequency === f
                    ? "border-primary bg-elevated text-primary-soft"
                    : "border-border text-muted",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          {frequency === "weekly" && (
            <div className="mt-2">
              <div className="label mb-1.5">Times per week: {weeklyTarget}</div>
              <input
                type="range"
                min={1}
                max={7}
                value={weeklyTarget}
                onChange={(e) => setWeeklyTarget(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          )}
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
          <div className="label mb-2">XP per completion</div>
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
                +{DIFFICULTY[d].defaultXp}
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
              <option value="">— No goal —</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <button onClick={submit} disabled={name.trim().length < 2} className="btn-primary w-full">
          {isEdit ? "Save changes" : "Add habit"}
        </button>
      </div>
    </Sheet>
  );
}

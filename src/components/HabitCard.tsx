import { useState } from "react";
import type { Habit } from "@/types";
import { useStore } from "@/store/useStore";
import { attributeMeta } from "@/lib/constants";
import { habitStreak, loggedToday, weekCompletions } from "@/lib/habits";
import { celebrate } from "./Feedback";
import { AddHabit } from "./AddHabit";
import { cx } from "@/lib/util";

export function HabitCard({ habit, showDelete = true }: { habit: Habit; showDelete?: boolean }) {
  const logs = useStore((s) => s.habitLogs);
  const toggle = useStore((s) => s.toggleHabitToday);
  const deleteHabit = useStore((s) => s.deleteHabit);

  const meta = attributeMeta(habit.attribute);
  const done = loggedToday(habit, logs);
  const streak = habitStreak(habit, logs);
  const [editing, setEditing] = useState(false);

  const onToggle = () => {
    const result = toggle(habit.id);
    if (result) celebrate(result);
  };

  return (
    <div
      className={cx("card flex items-center gap-3 p-3 transition-opacity", done && "opacity-70")}
      style={{ borderLeft: `3px solid ${meta.color}` }}
    >
      <button
        onClick={onToggle}
        aria-label={done ? "Undo today's completion" : "Complete for today"}
        className={cx(
          "grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-sm transition-all active:scale-90",
          done
            ? "border-success/60 bg-success/20 text-success"
            : "border-border bg-elevated text-transparent hover:border-primary/60",
        )}
      >
        ✓
      </button>

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{habit.name}</div>
        {habit.note && <div className="mt-0.5 line-clamp-2 text-xs text-muted">{habit.note}</div>}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
            {meta.icon} {meta.label}
          </span>
          <span className="chip capitalize">
            {habit.frequency === "weekly"
              ? `${weekCompletions(habit, logs)}/${habit.weeklyTarget} this week`
              : "daily"}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <div
          className={cx(
            "flex items-center gap-1 text-sm font-bold",
            streak.current > 0 ? "text-warning" : "text-faint",
          )}
          title={`Best: ${streak.best} ${streak.unit}`}
        >
          🔥 {streak.current}
          <span className="text-[10px] font-normal text-faint">{streak.unit}</span>
        </div>
        <div className="text-[11px] font-semibold text-primary-soft">+{habit.xp}</div>
        {showDelete && (
          <div className="flex gap-1.5">
            <button
              onClick={() => setEditing(true)}
              className="text-[10px] text-faint hover:text-primary-soft"
              aria-label="Edit habit"
            >
              edit
            </button>
            <button
              onClick={() => deleteHabit(habit.id)}
              className="text-[10px] text-faint hover:text-danger"
              aria-label="Delete habit"
            >
              remove
            </button>
          </div>
        )}
      </div>

      {editing && <AddHabit open={editing} habit={habit} onClose={() => setEditing(false)} />}
    </div>
  );
}

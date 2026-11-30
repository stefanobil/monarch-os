import { useState } from "react";
import type { Quest } from "@/types";
import { attributeMeta, DIFFICULTY } from "@/lib/constants";
import { useStore } from "@/store/useStore";
import { celebrate } from "./Feedback";
import { AddQuest } from "./AddQuest";
import { cx, todayISO } from "@/lib/util";

export function QuestCard({
  quest,
  goalTitle,
  showReschedule = false,
}: {
  quest: Quest;
  goalTitle?: string;
  /** When true (overdue views), show a "→ Today" button. */
  showReschedule?: boolean;
}) {
  const completeQuest = useStore((s) => s.completeQuest);
  const uncompleteQuest = useStore((s) => s.uncompleteQuest);
  const deleteQuest = useStore((s) => s.deleteQuest);
  const updateQuest = useStore((s) => s.updateQuest);
  const meta = attributeMeta(quest.attribute);
  const done = quest.status === "done";
  const [editing, setEditing] = useState(false);

  const onToggle = () => {
    if (done) {
      uncompleteQuest(quest.id);
    } else {
      const result = completeQuest(quest.id);
      if (result) celebrate(result);
    }
  };

  return (
    <div
      className={cx("card flex items-center gap-3 p-3 transition-opacity", done && "opacity-55")}
      style={{ borderLeft: `3px solid ${meta.color}` }}
    >
      <button
        onClick={onToggle}
        aria-label={done ? "Mark quest incomplete" : "Complete quest"}
        className={cx(
          "grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-sm transition-all active:scale-90",
          done
            ? "border-success/60 bg-success/20 text-success"
            : "border-border bg-elevated text-transparent hover:border-primary/60",
        )}
      >
        ✓
      </button>

      <div className="min-w-0 flex-1">
        <div className={cx("truncate text-sm font-semibold", done && "line-through")}>
          {quest.title}
        </div>
        {quest.description && (
          <div className="mt-0.5 line-clamp-2 text-xs text-muted">{quest.description}</div>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
            {meta.icon} {meta.label}
          </span>
          <span className="chip">{DIFFICULTY[quest.difficulty].label}</span>
          {goalTitle && (
            <span className="chip max-w-[9rem] truncate" title={goalTitle}>
              ⌖ {goalTitle}
            </span>
          )}
        </div>
        {showReschedule && (
          <button
            onClick={() => updateQuest(quest.id, { scheduledFor: todayISO() })}
            className="mt-1.5 text-xs font-semibold text-primary-soft hover:text-primary"
          >
            → Move to today
          </button>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <div className="text-sm font-bold text-primary-soft">+{quest.xp}</div>
        {!done && (
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-faint hover:text-primary-soft"
            aria-label="Edit quest"
          >
            edit
          </button>
        )}
        <button
          onClick={() => deleteQuest(quest.id)}
          className="text-xs text-faint hover:text-danger"
          aria-label="Delete quest"
        >
          remove
        </button>
      </div>

      {editing && <AddQuest open={editing} quest={quest} onClose={() => setEditing(false)} />}
    </div>
  );
}

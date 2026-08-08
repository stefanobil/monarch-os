import { useEffect, useState } from "react";
import { Sheet } from "./ui";
import { useStore } from "@/store/useStore";
import type { Note } from "@/types";

export function NoteEditor({
  open,
  note,
  onClose,
}: {
  open: boolean;
  note: Note | null; // null = create mode
  onClose: () => void;
}) {
  const addNote = useStore((s) => s.addNote);
  const updateNote = useStore((s) => s.updateNote);
  const deleteNote = useStore((s) => s.deleteNote);
  const goals = useStore((s) => s.goals).filter((g) => !g.archivedAt);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [goalId, setGoalId] = useState("");

  // Reset fields whenever the target note (or mode) changes.
  useEffect(() => {
    setTitle(note?.title ?? "");
    setBody(note?.body ?? "");
    setGoalId(note?.goalId ?? "");
  }, [note, open]);

  const save = () => {
    if (body.trim().length === 0 && title.trim().length === 0) {
      onClose();
      return;
    }
    if (note) {
      updateNote(note.id, { title, body, goalId: goalId || null });
    } else {
      addNote({ title, body, goalId: goalId || null });
    }
    onClose();
  };

  return (
    <Sheet open={open} onClose={save} title={note ? "Edit note" : "New note"}>
      <div className="space-y-4">
        <input
          autoFocus={!note}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="input font-semibold"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your thoughts, plans, ideas…"
          rows={7}
          className="input resize-none leading-relaxed"
        />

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

        <div className="flex gap-2">
          <button onClick={save} className="btn-primary flex-1">
            {note ? "Save" : "Add note"}
          </button>
          {note && (
            <button
              onClick={() => {
                deleteNote(note.id);
                onClose();
              }}
              className="btn-ghost text-danger"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}

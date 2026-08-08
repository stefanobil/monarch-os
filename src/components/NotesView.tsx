import { useState } from "react";
import { useStore } from "@/store/useStore";
import { EmptyState } from "./ui";
import { NoteEditor } from "./NoteEditor";
import type { Note } from "@/types";

export function NotesView() {
  const notes = useStore((s) => s.notes);
  const goals = useStore((s) => s.goals);
  const [editing, setEditing] = useState<Note | null>(null);
  const [open, setOpen] = useState(false);

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  const openEdit = (n: Note) => {
    setEditing(n);
    setOpen(true);
  };

  const goalTitle = (id: string | null) =>
    id ? goals.find((g) => g.id === id)?.title : undefined;

  return (
    <div className="space-y-4">
      <button onClick={openNew} className="btn-primary w-full">
        ✍️ New note
      </button>

      {notes.length === 0 ? (
        <EmptyState
          icon="📝"
          title="No notes yet"
          subtitle="Capture ideas, plans, and reflections. Link a note to a goal to keep your thinking connected to your mission."
        />
      ) : (
        <div className="space-y-2">
          {notes.map((n) => {
            const linked = goalTitle(n.goalId);
            return (
              <button
                key={n.id}
                onClick={() => openEdit(n)}
                className="card w-full p-4 text-left transition-colors hover:border-primary/40"
              >
                {n.title && <div className="text-sm font-bold">{n.title}</div>}
                {n.body && (
                  <div className="mt-0.5 line-clamp-3 whitespace-pre-wrap text-xs text-muted">
                    {n.body}
                  </div>
                )}
                <div className="mt-2 flex items-center gap-2 text-[10px] text-faint">
                  <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                  {linked && <span className="chip">⌖ {linked}</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <NoteEditor open={open} note={editing} onClose={() => setOpen(false)} />
    </div>
  );
}

import { useState } from "react";
import { CalendarView } from "@/components/CalendarView";
import { NotesView } from "@/components/NotesView";
import { cx } from "@/lib/util";

type Mode = "calendar" | "notes";

export function Planner() {
  const [mode, setMode] = useState<Mode>("calendar");

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-black tracking-tight">Planner</h1>
        <p className="text-xs text-muted">Your days at a glance, and a place to think.</p>
      </header>

      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-elevated p-1">
        {(["calendar", "notes"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cx(
              "rounded-lg py-2 text-sm font-semibold capitalize transition-colors",
              mode === m ? "bg-primary text-white shadow-glow-sm" : "text-muted",
            )}
          >
            {m === "calendar" ? "📅 Calendar" : "📝 Notes"}
          </button>
        ))}
      </div>

      {mode === "calendar" ? <CalendarView /> : <NotesView />}
    </div>
  );
}

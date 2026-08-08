import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { QuestCard } from "./QuestCard";
import {
  monthGrid,
  monthLabel,
  inMonth,
  stepMonth,
  WEEKDAY_HEADERS,
} from "@/lib/calendar";
import { attributeMeta } from "@/lib/constants";
import { todayISO, cx } from "@/lib/util";

export function CalendarView() {
  const quests = useStore((s) => s.quests);
  const habits = useStore((s) => s.habits);
  const habitLogs = useStore((s) => s.habitLogs);
  const goals = useStore((s) => s.goals);

  const today = todayISO();
  const now = new Date();
  const [ym, setYm] = useState({ year: now.getFullYear(), month0: now.getMonth() });
  const [selected, setSelected] = useState(today);

  const weeks = useMemo(() => monthGrid(ym.year, ym.month0), [ym]);

  // Per-day aggregates.
  const questsByDay = useMemo(() => {
    const m = new Map<string, { total: number; done: number }>();
    for (const q of quests) {
      const e = m.get(q.scheduledFor) ?? { total: 0, done: 0 };
      e.total += 1;
      if (q.status === "done") e.done += 1;
      m.set(q.scheduledFor, e);
    }
    return m;
  }, [quests]);

  const habitLogDays = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of habitLogs) m.set(l.date, (m.get(l.date) ?? 0) + 1);
    return m;
  }, [habitLogs]);

  const selectedQuests = quests.filter((q) => q.scheduledFor === selected);
  const selectedLogs = habitLogs.filter((l) => l.date === selected);
  const goalTitleOf = (id: string | null) =>
    id ? goals.find((g) => g.id === id)?.title : undefined;
  const habitName = (id: string) => habits.find((h) => h.id === id)?.name ?? "Habit";

  return (
    <div className="space-y-4">
      {/* Month header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setYm((v) => stepMonth(v.year, v.month0, -1))}
          className="btn-ghost px-3 py-1.5 text-sm"
          aria-label="Previous month"
        >
          ‹
        </button>
        <div className="text-sm font-bold">{monthLabel(ym.year, ym.month0)}</div>
        <button
          onClick={() => setYm((v) => stepMonth(v.year, v.month0, 1))}
          className="btn-ghost px-3 py-1.5 text-sm"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {/* Grid */}
      <div className="card p-2">
        <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-faint">
          {WEEKDAY_HEADERS.map((d, i) => (
            <div key={i}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weeks.flat().map((date) => {
            const q = questsByDay.get(date);
            const hasHabit = habitLogDays.has(date);
            const isCurrentMonth = inMonth(date, ym.year, ym.month0);
            const isToday = date === today;
            const isSelected = date === selected;
            const day = Number(date.slice(8, 10));
            return (
              <button
                key={date}
                onClick={() => setSelected(date)}
                className={cx(
                  "flex aspect-square flex-col items-center justify-center rounded-lg text-xs transition-colors",
                  isSelected
                    ? "bg-primary text-white"
                    : isToday
                      ? "bg-elevated text-primary-soft ring-1 ring-primary/50"
                      : "hover:bg-elevated",
                  !isCurrentMonth && !isSelected && "text-faint/50",
                )}
              >
                <span className={cx(isToday && !isSelected && "font-bold")}>{day}</span>
                <span className="mt-0.5 flex h-1.5 items-center gap-0.5">
                  {q && (
                    <span
                      className="h-1 w-1 rounded-full"
                      style={{ background: isSelected ? "#fff" : "#8b5cf6" }}
                    />
                  )}
                  {hasHabit && (
                    <span
                      className="h-1 w-1 rounded-full"
                      style={{ background: isSelected ? "#fff" : "#34d399" }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold">
            {new Date(`${selected}T00:00:00`).toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </h3>
          {selected !== today && (
            <button onClick={() => setSelected(today)} className="text-xs text-primary-soft">
              Today
            </button>
          )}
        </div>

        {selectedQuests.length === 0 && selectedLogs.length === 0 ? (
          <div className="card px-4 py-6 text-center text-xs text-muted">
            Nothing scheduled for this day.
          </div>
        ) : (
          <div className="space-y-2">
            {selectedQuests.map((q) => (
              <QuestCard key={q.id} quest={q} goalTitle={goalTitleOf(q.goalId)} />
            ))}
            {selectedLogs.length > 0 && (
              <div className="card p-3">
                <div className="label mb-2">Habits completed 🔥</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLogs.map((l) => {
                    const h = habits.find((x) => x.id === l.habitId);
                    const color = h ? attributeMeta(h.attribute).color : "#8b8b9a";
                    return (
                      <span
                        key={l.id}
                        className="chip"
                        style={{ color, borderColor: `${color}55` }}
                      >
                        {habitName(l.habitId)}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

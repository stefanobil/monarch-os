import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { SectionTitle, EmptyState } from "@/components/ui";
import { QuestCard } from "@/components/QuestCard";
import { HabitCard } from "@/components/HabitCard";
import { AddQuest } from "@/components/AddQuest";
import { AddHabit } from "@/components/AddHabit";
import { todayISO, cx } from "@/lib/util";

type Mode = "quests" | "habits";
type Filter = "today" | "all" | "done";

export function Quests() {
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const habits = useStore((s) => s.habits).filter((h) => !h.archivedAt);

  const [mode, setMode] = useState<Mode>("quests");
  const [questOpen, setQuestOpen] = useState(false);
  const [habitOpen, setHabitOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("today");

  const today = todayISO();
  const goalTitleOf = (id: string | null) =>
    id ? goals.find((g) => g.id === id)?.title : undefined;

  const shown = useMemo(() => {
    if (filter === "done") return quests.filter((q) => q.status === "done");
    if (filter === "today") return quests.filter((q) => q.scheduledFor === today);
    return quests;
  }, [quests, filter, today]);

  const filters: Array<{ key: Filter; label: string }> = [
    { key: "today", label: "Today" },
    { key: "all", label: "All" },
    { key: "done", label: "Completed" },
  ];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-black tracking-tight">Missions</h1>
        <p className="text-xs text-muted">One-off quests and recurring habits. XP flows to your Kingdom.</p>
      </header>

      {/* Quests / Habits segmented control */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-elevated p-1">
        {(["quests", "habits"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cx(
              "rounded-lg py-2 text-sm font-semibold capitalize transition-colors",
              mode === m ? "bg-primary text-white shadow-glow-sm" : "text-muted",
            )}
          >
            {m === "quests" ? "⚔ Quests" : "🔥 Habits"}
          </button>
        ))}
      </div>

      {mode === "quests" ? (
        <>
          <button onClick={() => setQuestOpen(true)} className="btn-primary w-full">
            ⚔ Add quest
          </button>
          <div className="flex gap-1.5">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={
                  filter === f.key ? "chip border-primary/60 text-primary-soft" : "chip hover:text-ink"
                }
              >
                {f.label}
              </button>
            ))}
          </div>
          <section>
            <SectionTitle>
              {shown.length} quest{shown.length === 1 ? "" : "s"}
            </SectionTitle>
            {shown.length === 0 ? (
              <EmptyState
                icon="⚔"
                title="Nothing here yet"
                subtitle="Add a quest, or head to Goals and use /goal to generate a set automatically."
              />
            ) : (
              <div className="space-y-2">
                {shown.map((q) => (
                  <QuestCard key={q.id} quest={q} goalTitle={goalTitleOf(q.goalId)} />
                ))}
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          <button onClick={() => setHabitOpen(true)} className="btn-primary w-full">
            🔥 Add habit
          </button>
          <section>
            <SectionTitle>
              {habits.length} habit{habits.length === 1 ? "" : "s"}
            </SectionTitle>
            {habits.length === 0 ? (
              <EmptyState
                icon="🔥"
                title="No habits yet"
                subtitle="Habits are how consistency becomes identity. Start with one you can keep every day."
              />
            ) : (
              <div className="space-y-2">
                {habits.map((h) => (
                  <HabitCard key={h.id} habit={h} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <AddQuest open={questOpen} onClose={() => setQuestOpen(false)} />
      <AddHabit open={habitOpen} onClose={() => setHabitOpen(false)} />
    </div>
  );
}

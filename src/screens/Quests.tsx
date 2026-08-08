import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { SectionTitle, EmptyState } from "@/components/ui";
import { QuestCard } from "@/components/QuestCard";
import { AddQuest } from "@/components/AddQuest";
import { todayISO } from "@/lib/util";

type Filter = "today" | "all" | "done";

export function Quests() {
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const [questOpen, setQuestOpen] = useState(false);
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
        <h1 className="text-xl font-black tracking-tight">Quests</h1>
        <p className="text-xs text-muted">Your missions. One tap to complete, XP flows to your Kingdom.</p>
      </header>

      <button onClick={() => setQuestOpen(true)} className="btn-primary w-full">
        ⚔ Add quest
      </button>

      <div className="flex gap-1.5">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={
              filter === f.key
                ? "chip border-primary/60 text-primary-soft"
                : "chip hover:text-ink"
            }
          >
            {f.label}
          </button>
        ))}
      </div>

      <section>
        <SectionTitle>{shown.length} quest{shown.length === 1 ? "" : "s"}</SectionTitle>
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

      <AddQuest open={questOpen} onClose={() => setQuestOpen(false)} />
    </div>
  );
}

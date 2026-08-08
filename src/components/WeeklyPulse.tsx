import { useMemo } from "react";
import { useStore } from "@/store/useStore";
import { weeklyPulse } from "@/lib/analytics";

export function WeeklyPulse() {
  const quests = useStore((s) => s.quests);
  const habitLogs = useStore((s) => s.habitLogs);
  const pulse = useMemo(() => weeklyPulse(quests, habitLogs), [quests, habitLogs]);

  const max = Math.max(1, ...pulse.days.map((d) => d.xp));
  const today = pulse.days[pulse.days.length - 1]?.date;

  return (
    <div className="card p-4">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <div className="label">This week</div>
          <div className="text-xl font-black">{pulse.xpThisWeek.toLocaleString()} XP</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-success">
            {Math.round(pulse.completionRate * 100)}%
          </div>
          <div className="text-[10px] uppercase tracking-wider text-faint">completion</div>
        </div>
      </div>

      <div className="flex items-end justify-between gap-1.5" style={{ height: 64 }}>
        {pulse.days.map((d) => {
          const h = Math.round((d.xp / max) * 100);
          const isToday = d.date === today;
          return (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t transition-[height] duration-500"
                  style={{
                    height: `${d.xp > 0 ? Math.max(6, h) : 2}%`,
                    background: isToday
                      ? "linear-gradient(180deg,#a78bfa,#6d28d9)"
                      : d.xp > 0
                        ? "#4c4c63"
                        : "#22222e",
                  }}
                  title={`${d.label}: ${d.xp} XP`}
                />
              </div>
              <span className={isToday ? "text-[9px] text-primary-soft" : "text-[9px] text-faint"}>
                {d.label[0]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex justify-between text-[11px] text-muted">
        <span>
          {pulse.questsCompleted} quest{pulse.questsCompleted === 1 ? "" : "s"} completed
        </span>
        {pulse.best && (
          <span className="text-faint">
            Best day: {pulse.best.label} ({pulse.best.xp} XP)
          </span>
        )}
      </div>
    </div>
  );
}

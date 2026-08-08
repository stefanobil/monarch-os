import { useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { ATTRIBUTES } from "@/lib/constants";
import { ProgressBar } from "@/components/ui";
import { getLevelProgress } from "@/lib/xp";
import { computeShadows, unlockedShadowCount } from "@/lib/shadows";
import { evaluateAchievements, type AchievementStats } from "@/lib/achievements";
import { habitStreak } from "@/lib/habits";
import { isBossDefeated } from "@/lib/boss";
import { cx } from "@/lib/util";

type View = "map" | "shadows" | "feats";

function tierName(level: number): string {
  if (level >= 20) return "Citadel";
  if (level >= 10) return "City";
  if (level >= 5) return "Township";
  return "Settlement";
}

export function Kingdom() {
  const attributes = useStore((s) => s.attributes);
  const totalXp = useStore((s) => s.profile.totalXp);
  const quests = useStore((s) => s.quests);
  const goals = useStore((s) => s.goals);
  const habits = useStore((s) => s.habits);
  const habitLogs = useStore((s) => s.habitLogs);
  const bosses = useStore((s) => s.bosses);

  const [view, setView] = useState<View>("map");

  const shadows = useMemo(() => computeShadows(attributes), [attributes]);

  const stats: AchievementStats = useMemo(() => {
    const bestHabitStreak = habits.reduce((best, h) => {
      const s = habitStreak(h, habitLogs);
      const days = s.unit === "weeks" ? s.current * 7 : s.current;
      return Math.max(best, days);
    }, 0);
    return {
      questsCompleted: quests.filter((q) => q.status === "done").length,
      totalXp,
      level: getLevelProgress(totalXp).level,
      goalsCreated: goals.length,
      bestHabitStreak,
      bossesDefeated: bosses.filter(isBossDefeated).length,
      shadowsUnlocked: unlockedShadowCount(attributes),
    };
  }, [quests, totalXp, goals, habits, habitLogs, bosses, attributes]);

  const achievements = useMemo(() => evaluateAchievements(stats), [stats]);
  const unlockedShadows = shadows.filter((s) => s.unlocked).length;
  const unlockedFeats = achievements.filter((a) => a.unlocked).length;

  const tabs: Array<{ key: View; label: string }> = [
    { key: "map", label: "Map" },
    { key: "shadows", label: `Shadows ${unlockedShadows}/${shadows.length}` },
    { key: "feats", label: `Feats ${unlockedFeats}/${achievements.length}` },
  ];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-black tracking-tight">Kingdom ♛</h1>
        <p className="text-xs text-muted">Your dominion: territories, shadows, and feats of legend.</p>
      </header>

      <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-elevated p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setView(t.key)}
            className={cx(
              "rounded-lg py-2 text-[11px] font-semibold transition-colors",
              view === t.key ? "bg-primary text-white shadow-glow-sm" : "text-muted",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {view === "map" && <MapView attributes={attributes} totalXp={totalXp} />}
      {view === "shadows" && <ShadowsView shadows={shadows} />}
      {view === "feats" && <FeatsView achievements={achievements} />}
    </div>
  );
}

function MapView({
  attributes,
  totalXp,
}: {
  attributes: Record<string, number>;
  totalXp: number;
}) {
  const territories = ATTRIBUTES.map((a) => {
    const xp = attributes[a.key];
    return { meta: a, xp, progress: getLevelProgress(xp) };
  });
  const strongest = [...territories].sort((a, b) => b.xp - a.xp)[0];

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="label">Total dominion</div>
            <div className="text-2xl font-black">{totalXp.toLocaleString()} XP</div>
          </div>
          {strongest.xp > 0 && (
            <div className="text-right">
              <div className="label">Strongest</div>
              <div className="text-sm font-bold" style={{ color: strongest.meta.color }}>
                {strongest.meta.icon} {strongest.meta.label}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {territories.map(({ meta, xp, progress }) => (
          <div key={meta.key} className="card p-4" style={{ borderTop: `2px solid ${meta.color}` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg" style={{ color: meta.color }}>
                  {meta.icon}
                </span>
                <div>
                  <div className="text-sm font-bold">{meta.label}</div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: meta.color }}>
                    {tierName(progress.level)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-black" style={{ color: meta.color }}>
                  Lv {progress.level}
                </div>
                <div className="text-[10px] text-faint">{xp.toLocaleString()} XP</div>
              </div>
            </div>
            <div className="mt-3">
              <ProgressBar value={progress.progress} color={meta.color} height={6} />
              <div className="mt-1 text-right text-[10px] text-faint">
                {progress.xpToNext} XP to Lv {progress.level + 1}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShadowsView({ shadows }: { shadows: ReturnType<typeof computeShadows> }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">
        Shadows are avatars of the capabilities you've built. Level an attribute to summon them.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shadows.map(({ def, unlocked, currentLevel }) => (
          <div
            key={def.id}
            className={cx(
              "card flex flex-col items-center gap-1 p-4 text-center",
              unlocked ? "animate-pulse-glow" : "opacity-60",
            )}
          >
            <div
              className={cx(
                "grid h-14 w-14 place-items-center rounded-xl text-2xl",
                unlocked ? "bg-primary/20 text-primary-soft" : "bg-void text-faint",
              )}
            >
              {unlocked ? def.icon : "🔒"}
            </div>
            <div className="text-xs font-bold">{unlocked ? def.name : "Locked"}</div>
            <div className="text-[10px] text-faint">
              {unlocked ? def.title : `${def.title} · Lv ${currentLevel}/${def.minLevel}`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeatsView({ achievements }: { achievements: ReturnType<typeof evaluateAchievements> }) {
  return (
    <div className="space-y-2">
      {achievements.map(({ def, current, progress, unlocked }) => (
        <div
          key={def.id}
          className={cx("card flex items-center gap-3 p-3", !unlocked && "opacity-70")}
        >
          <div
            className={cx(
              "grid h-10 w-10 shrink-0 place-items-center rounded-lg text-lg",
              unlocked ? "bg-warning/20 text-warning" : "bg-void text-faint",
            )}
          >
            {unlocked ? def.icon : "🔒"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold">{def.name}</span>
              {unlocked && <span className="text-[10px] font-bold text-success">✓ UNLOCKED</span>}
            </div>
            <div className="text-[11px] text-muted">{def.description}</div>
            {!unlocked && (
              <div className="mt-1.5">
                <ProgressBar value={progress} height={4} />
                <div className="mt-0.5 text-right text-[9px] text-faint">
                  {Math.min(current, def.target)} / {def.target}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

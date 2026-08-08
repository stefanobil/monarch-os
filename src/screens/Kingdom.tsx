import { useStore } from "@/store/useStore";
import { ATTRIBUTES } from "@/lib/constants";
import { ProgressBar } from "@/components/ui";
import { getLevelProgress } from "@/lib/xp";

export function Kingdom() {
  const attributes = useStore((s) => s.attributes);
  const totalXp = useStore((s) => s.profile.totalXp);

  const territories = ATTRIBUTES.map((a) => {
    const xp = attributes[a.key];
    return { meta: a, xp, progress: getLevelProgress(xp) };
  });

  const strongest = [...territories].sort((a, b) => b.xp - a.xp)[0];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-black tracking-tight">Kingdom ♛</h1>
        <p className="text-xs text-muted">
          Six territories of your life. Each quest grows the land it belongs to.
        </p>
      </header>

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
                  <div className="text-[10px] text-faint">{meta.blurb}</div>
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

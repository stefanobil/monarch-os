import type { Rank } from "@/lib/xp";
import { cx } from "@/lib/util";

const RANK_STYLES: Record<Rank, string> = {
  E: "from-zinc-600 to-zinc-500 text-zinc-100",
  D: "from-emerald-800 to-emerald-600 text-emerald-50",
  C: "from-sky-800 to-sky-600 text-sky-50",
  B: "from-blue-800 to-indigo-600 text-indigo-50",
  A: "from-violet-800 to-violet-600 text-violet-50",
  S: "from-fuchsia-700 to-violet-500 text-fuchsia-50",
  SS: "from-amber-600 to-fuchsia-600 text-amber-50",
  SSS: "from-amber-500 to-rose-500 text-amber-50",
  MONARCH: "from-amber-400 via-fuchsia-500 to-violet-600 text-white",
};

export function RankBadge({ rank, size = "md" }: { rank: Rank; size?: "sm" | "md" | "lg" }) {
  const dims =
    size === "lg"
      ? "h-14 w-14 text-xl"
      : size === "sm"
        ? "h-8 w-8 text-xs"
        : "h-11 w-11 text-sm";
  return (
    <div
      className={cx(
        "grid place-items-center rounded-xl bg-gradient-to-br font-black tracking-tight shadow-glow-sm",
        dims,
        RANK_STYLES[rank],
      )}
      title={`Rank ${rank}`}
      aria-label={`Rank ${rank}`}
    >
      {rank}
    </div>
  );
}

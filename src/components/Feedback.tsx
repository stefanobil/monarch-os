import { create } from "zustand";
import { useEffect } from "react";
import type { CompletionResult } from "@/store/useStore";
import { attributeMeta } from "@/lib/constants";
import { uid } from "@/lib/util";

interface Toast {
  id: string;
  xp: number;
  color: string;
  label: string;
}

interface FeedbackStore {
  toasts: Toast[];
  levelUp: number | null;
  bossDefeated: string | null;
  push: (r: CompletionResult) => void;
  pushBoss: (name: string) => void;
  dismissToast: (id: string) => void;
  clearLevelUp: () => void;
  clearBoss: () => void;
}

const useFeedback = create<FeedbackStore>((set) => ({
  toasts: [],
  levelUp: null,
  bossDefeated: null,
  push: (r) => {
    const meta = attributeMeta(r.attribute);
    const toast: Toast = {
      id: uid("t_"),
      xp: r.xpGained,
      color: meta.color,
      label: meta.label,
    };
    set((s) => ({
      toasts: [...s.toasts, toast],
      levelUp: r.leveledUp ? r.newLevel : s.levelUp,
    }));
  },
  pushBoss: (name) => set({ bossDefeated: name }),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clearLevelUp: () => set({ levelUp: null }),
  clearBoss: () => set({ bossDefeated: null }),
}));

/** Call this from anywhere after completing a quest. */
export function celebrate(result: CompletionResult) {
  useFeedback.getState().push(result);
}

/** Trigger the full-screen "BOSS DEFEATED" celebration. */
export function celebrateBoss(name: string) {
  useFeedback.getState().pushBoss(name);
}

export function FeedbackLayer() {
  const { toasts, levelUp, bossDefeated, dismissToast, clearLevelUp, clearBoss } = useFeedback();

  useEffect(() => {
    if (!levelUp) return;
    const t = setTimeout(clearLevelUp, 2600);
    return () => clearTimeout(t);
  }, [levelUp, clearLevelUp]);

  useEffect(() => {
    if (!bossDefeated) return;
    const t = setTimeout(clearBoss, 3200);
    return () => clearTimeout(t);
  }, [bossDefeated, clearBoss]);

  return (
    <>
      {bossDefeated && (
        <div
          className="fixed inset-0 z-[80] grid place-items-center bg-black/70 backdrop-blur-sm"
          onClick={clearBoss}
        >
          <div className="animate-fade-up px-6 text-center">
            <div className="text-5xl">☠</div>
            <div className="mt-3 text-xs font-bold uppercase tracking-[0.3em] text-danger">
              Boss Defeated
            </div>
            <div className="mt-1 text-2xl font-black text-ink">{bossDefeated}</div>
            <div className="mt-2 text-sm text-primary-soft">+300 XP · The kingdom is yours ⚔</div>
          </div>
        </div>
      )}
      {/* Floating +XP toasts, stacked bottom-center above the nav. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-1">
        {toasts.map((t) => (
          <XpToast key={t.id} toast={t} onDone={() => dismissToast(t.id)} />
        ))}
      </div>

      {levelUp && (
        <div className="pointer-events-none fixed inset-0 z-[70] grid place-items-center">
          <div className="animate-fade-up rounded-2xl border border-primary/40 bg-elevated/95 px-8 py-6 text-center shadow-glow">
            <div className="label text-primary-soft">Level Up</div>
            <div className="mt-1 text-4xl font-black tracking-tight">LV {levelUp}</div>
            <div className="mt-1 text-xs text-muted">Your legend grows. ⚔</div>
          </div>
        </div>
      )}
    </>
  );
}

function XpToast({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div
      className="animate-xp-pop rounded-full px-3 py-1 text-sm font-bold"
      style={{ color: toast.color, textShadow: `0 0 12px ${toast.color}` }}
    >
      +{toast.xp} {toast.label} XP
    </div>
  );
}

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
  push: (r: CompletionResult) => void;
  dismissToast: (id: string) => void;
  clearLevelUp: () => void;
}

const useFeedback = create<FeedbackStore>((set) => ({
  toasts: [],
  levelUp: null,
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
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clearLevelUp: () => set({ levelUp: null }),
}));

/** Call this from anywhere after completing a quest. */
export function celebrate(result: CompletionResult) {
  useFeedback.getState().push(result);
}

export function FeedbackLayer() {
  const { toasts, levelUp, dismissToast, clearLevelUp } = useFeedback();

  useEffect(() => {
    if (!levelUp) return;
    const t = setTimeout(clearLevelUp, 2600);
    return () => clearTimeout(t);
  }, [levelUp, clearLevelUp]);

  return (
    <>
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

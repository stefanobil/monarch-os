import { useEffect, useState } from "react";
import { create } from "zustand";
import { useStore } from "@/store/useStore";
import { cx } from "@/lib/util";

const ONBOARD_KEY = "monarch-os:onboarded";

export function hasOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARD_KEY) === "1";
  } catch {
    return false;
  }
}

function markOnboarded() {
  try {
    localStorage.setItem(ONBOARD_KEY, "1");
  } catch {
    /* private mode — fine, guide just shows again next time */
  }
}

interface Step {
  icon: string;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    icon: "👑",
    title: "Welcome to MONARCH OS",
    body: "This isn't a to-do app. It's a system for becoming who you want to be. Don't just manage tasks — build your character.",
  },
  {
    icon: "⌖",
    title: "The loop",
    body: "Everything connects: Vision → Goals → Quests → XP → Attributes → Identity. Every real action levels up the person you're building.",
  },
  {
    icon: "⚔",
    title: "How a day works",
    body: "Use /goal to turn an objective into quests. Tap a quest to complete it and earn XP. Build habits for streaks. Big goals become Boss Battles.",
  },
];

/** First-run guide. Also replayable from Profile. */
export function Onboarding({ onDone }: { onDone: () => void }) {
  const updateProfile = useStore((s) => s.updateProfile);
  const existingIdentity = useStore((s) => s.profile.identity);
  const [step, setStep] = useState(0);
  const [identity, setIdentity] = useState(existingIdentity ?? "");

  const isLast = step === STEPS.length; // final = identity step
  const current = STEPS[step];

  const finish = () => {
    if (identity.trim()) updateProfile({ identity: identity.trim() });
    markOnboarded();
    onDone();
  };

  const skip = () => {
    markOnboarded();
    onDone();
  };

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-void/95 p-6 backdrop-blur-sm">
      <div className="card-elevated w-full max-w-sm p-6 text-center animate-fade-up">
        {!isLast ? (
          <>
            <div className="text-5xl">{current.icon}</div>
            <h2 className="mt-4 text-xl font-black">{current.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{current.body}</p>
          </>
        ) : (
          <>
            <div className="text-5xl">✍️</div>
            <h2 className="mt-4 text-xl font-black">Who are you becoming?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Name your identity — the north star every quest serves. You can change it anytime.
            </p>
            <textarea
              autoFocus
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              rows={2}
              placeholder="e.g. A focused, healthy entrepreneur who ships every day."
              className="input mt-4 resize-none text-left"
            />
          </>
        )}

        {/* Progress dots */}
        <div className="mt-6 flex justify-center gap-1.5">
          {Array.from({ length: STEPS.length + 1 }).map((_, i) => (
            <span
              key={i}
              className={cx(
                "h-1.5 rounded-full transition-all",
                i === step ? "w-6 bg-primary" : "w-1.5 bg-border",
              )}
            />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button onClick={skip} className="text-xs text-faint hover:text-muted">
            Skip
          </button>
          {!isLast ? (
            <button onClick={() => setStep((s) => s + 1)} className="btn-primary flex-1">
              Next
            </button>
          ) : (
            <button onClick={finish} className="btn-primary flex-1">
              ⚔ Enter the kingdom
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Tiny UI store so the guide can be opened from anywhere (e.g. Profile). */
interface GuideUI {
  open: boolean;
  openGuide: () => void;
  closeGuide: () => void;
}
const useGuideUI = create<GuideUI>((set) => ({
  open: false,
  openGuide: () => set({ open: true }),
  closeGuide: () => set({ open: false }),
}));

/** Call from anywhere to replay the guide. */
export function openGuide() {
  useGuideUI.getState().openGuide();
}

/**
 * Mounts the guide: opens automatically on first launch, and whenever
 * openGuide() is called. Render once near the app root.
 */
export function OnboardingHost() {
  const { open, openGuide: openIt, closeGuide } = useGuideUI();

  useEffect(() => {
    if (!hasOnboarded()) openIt();
  }, [openIt]);

  if (!open) return null;
  return <Onboarding onDone={closeGuide} />;
}

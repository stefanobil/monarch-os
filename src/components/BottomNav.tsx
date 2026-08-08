import { cx } from "@/lib/util";

export type Tab = "home" | "goals" | "quests" | "planner" | "kingdom" | "profile";

const TABS: Array<{ key: Tab; label: string; icon: string }> = [
  { key: "home", label: "Home", icon: "⌂" },
  { key: "goals", label: "Goals", icon: "⌖" },
  { key: "quests", label: "Quests", icon: "⚔" },
  { key: "planner", label: "Planner", icon: "◷" },
  { key: "kingdom", label: "Kingdom", icon: "♛" },
  { key: "profile", label: "Profile", icon: "◈" },
];

export function BottomNav({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-void/90 backdrop-blur-lg"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around">
        {TABS.map((t) => {
          const isActive = t.key === active;
          return (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className={cx(
                "relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors",
                isActive ? "text-primary-soft" : "text-faint hover:text-muted",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary shadow-glow-sm" />
              )}
              <span className="text-lg leading-none">{t.icon}</span>
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

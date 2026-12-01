import { useState } from "react";
import { BottomNav, type Tab } from "@/components/BottomNav";
import { FeedbackLayer } from "@/components/Feedback";
import { SplashScreen } from "@/components/SplashScreen";
import { OnboardingHost } from "@/components/Onboarding";
import { Home } from "@/screens/Home";
import { Goals } from "@/screens/Goals";
import { Quests } from "@/screens/Quests";
import { Kingdom } from "@/screens/Kingdom";
import { Profile } from "@/screens/Profile";

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) return <SplashScreen onDone={() => setShowSplash(false)} />;

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col">
      {/* Brand bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border/60 bg-void/80 px-4 py-3 backdrop-blur-lg">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-primary-deep to-primary text-xs font-black text-white shadow-glow-sm">
            M
          </span>
          <span className="text-sm font-black tracking-[0.2em]">MONARCH OS</span>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-faint">Build Your Kingdom</span>
      </div>

      {/* Screen content */}
      <main className="flex-1 px-4 pb-28 pt-5">
        {tab === "home" && <Home />}
        {tab === "goals" && <Goals />}
        {tab === "quests" && <Quests />}
        {tab === "kingdom" && <Kingdom />}
        {tab === "profile" && <Profile />}
      </main>

      <FeedbackLayer />
      <OnboardingHost />
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}

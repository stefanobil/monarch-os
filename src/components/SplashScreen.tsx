import { useEffect, useRef, useState } from "react";
import introVideo from "@/assets/intro.mp4";
import { cx } from "@/lib/util";

/**
 * Full-screen intro video shown at app launch. Autoplays muted (so browser
 * autoplay policies don't block it), can be skipped or unmuted, and hands off
 * to the app when it ends. A safety timeout guarantees the app is never
 * trapped behind the splash if the video fails to load.
 */
export function SplashScreen({ onDone }: { onDone: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(true);

  const dismiss = () => {
    if (leaving) return;
    setLeaving(true);
    // Let the fade-out play before unmounting.
    setTimeout(onDone, 450);
  };

  useEffect(() => {
    const v = videoRef.current;
    // Attempt autoplay; if the video can't load at all, don't strand the user.
    const fallback = setTimeout(() => {
      if (!v || v.readyState < 2) dismiss();
    }, 6000);
    v?.play().catch(() => {
      /* autoplay may be blocked; the Skip button still works */
    });
    return () => clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  return (
    <div
      className={cx(
        "fixed inset-0 z-[100] flex items-center justify-center bg-black transition-opacity duration-500",
        leaving ? "opacity-0" : "opacity-100",
      )}
    >
      <video
        ref={videoRef}
        src={introVideo}
        className="h-full w-full object-cover"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={dismiss}
      />

      {/* Controls overlay */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4">
        <div className="flex justify-end">
          <button
            onClick={toggleMute}
            className="pointer-events-auto rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? "🔇 Sound on" : "🔊 Sound off"}
          </button>
        </div>
        <div className="flex justify-center">
          <button
            onClick={dismiss}
            className="pointer-events-auto rounded-full bg-white/90 px-6 py-2 text-sm font-bold text-black shadow-glow-sm transition-transform active:scale-95"
          >
            Enter ⚔
          </button>
        </div>
      </div>
    </div>
  );
}

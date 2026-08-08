import type { Config } from "tailwindcss";

/**
 * MONARCH OS design system.
 * Dark, futuristic, premium. Electric violet / deep indigo primary,
 * cool blue secondary, restrained glow. Powerful + premium + mature.
 */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Near-black backgrounds, layered for depth.
        void: "#08080c",
        surface: "#0f0f16",
        elevated: "#16161f",
        border: "#22222e",
        // Electric violet / deep indigo primary.
        primary: {
          DEFAULT: "#8b5cf6",
          soft: "#a78bfa",
          deep: "#6d28d9",
        },
        // Cool blue secondary.
        secondary: {
          DEFAULT: "#38bdf8",
          deep: "#0ea5e9",
        },
        // Semantic.
        success: "#34d399",
        warning: "#fbbf24",
        danger: "#f87171",
        // Text.
        ink: "#f4f4f7",
        muted: "#8b8b9a",
        faint: "#5a5a6a",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(139, 92, 246, 0.45)",
        "glow-sm": "0 0 12px -2px rgba(139, 92, 246, 0.4)",
        card: "0 8px 24px -12px rgba(0, 0, 0, 0.6)",
      },
      keyframes: {
        "xp-pop": {
          "0%": { transform: "translateY(0) scale(0.9)", opacity: "0" },
          "20%": { transform: "translateY(-4px) scale(1.1)", opacity: "1" },
          "100%": { transform: "translateY(-28px) scale(1)", opacity: "0" },
        },
        "fade-up": {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "bar-fill": {
          "0%": { width: "0%" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 16px -6px rgba(139,92,246,0.5)" },
          "50%": { boxShadow: "0 0 28px -4px rgba(139,92,246,0.8)" },
        },
      },
      animation: {
        "xp-pop": "xp-pop 1s ease-out forwards",
        "fade-up": "fade-up 0.35s ease-out both",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;

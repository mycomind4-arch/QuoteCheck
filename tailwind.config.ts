import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#F6F1E7", deep: "#EDE5D3", card: "#FBF8F1", line: "#D9CFB9" },
        ink: { DEFAULT: "#16140F", soft: "#4A443A", mute: "#7A7263" },
        pencil: { DEFAULT: "#D63A1F", soft: "#F6D9D2", deep: "#9E2610" },
        moss: { DEFAULT: "#2F5D3A", soft: "#D8E6D5" },
        amber: { DEFAULT: "#B8791A", soft: "#F3E3C0" },
        navy: { DEFAULT: "#1B2A41" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        sheet: "0 1px 0 rgba(22,20,15,.04), 0 12px 32px -12px rgba(22,20,15,.18), 0 2px 6px rgba(22,20,15,.06)",
        lift: "0 20px 50px -20px rgba(22,20,15,.35)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "none" } },
        scan: { "0%": { top: "0%" }, "100%": { top: "100%" } },
        stamp: { "0%": { opacity: "0", transform: "scale(1.6) rotate(-14deg)" }, "60%": { opacity: "1", transform: "scale(.96) rotate(-7deg)" }, "100%": { opacity: "1", transform: "scale(1) rotate(-7deg)" } },
        draw: { to: { strokeDashoffset: "0" } },
      },
      animation: {
        rise: "rise .7s cubic-bezier(.2,.7,.2,1) both",
        scan: "scan 2.2s ease-in-out infinite alternate",
        stamp: "stamp .6s cubic-bezier(.2,.9,.3,1.2) .4s both",
        draw: "draw 1.4s ease-out .2s forwards",
      },
    },
  },
  plugins: [],
} satisfies Config;

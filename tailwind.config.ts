import type { Config } from "tailwindcss";

/**
 * Design tokens for the dashboard shell: deep-navy chrome, cool paper background,
 * teal for action and confidence, sand for anything that needs a human to look at it.
 */
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: { DEFAULT: "#F4F7FA", deep: "#EDF2F7" },
        card: "#FFFFFF",
        line: { DEFAULT: "#E2E8F0", soft: "#EFF3F8", strong: "#CBD5E1" },
        ink: { DEFAULT: "#0B1F33", soft: "#3F4E60", mute: "#5A6B7D" },
        shell: { DEFAULT: "#051D38", 700: "#08294A", 600: "#0C3557", 500: "#12456E", line: "#12395C" },
        brand: { DEFAULT: "#007A85", deep: "#005F69", soft: "#E3F2F3", line: "#B6DDE0" },
        sand: { DEFAULT: "#FDF6E8", line: "#EDDCB8", ink: "#8A6420" },
        ok: { DEFAULT: "#0F6B4D", soft: "#E3F4EC", line: "#BCE3D1" },
        warn: { DEFAULT: "#B7791F", soft: "#FDF1DC", line: "#F0DCB4" },
        risk: { DEFAULT: "#C0392B", soft: "#FBEAE7", line: "#F2CFC9" },

        /* Legacy aliases kept so older markup still resolves to the new palette. */
        paper: { DEFAULT: "#F4F7FA", deep: "#EDF2F7", card: "#FFFFFF", line: "#E2E8F0" },
        pencil: { DEFAULT: "#C0392B", soft: "#FBEAE7", deep: "#96271B" },
        moss: { DEFAULT: "#12805C", soft: "#E3F4EC" },
        amber: { DEFAULT: "#B7791F", soft: "#FDF1DC" },
        navy: { DEFAULT: "#051D38" },
      },
      fontFamily: {
        display: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,31,51,.05), 0 10px 26px -16px rgba(11,31,51,.22)",
        lift: "0 18px 44px -20px rgba(11,31,51,.35)",
        inset: "inset 0 1px 0 rgba(255,255,255,.06)",
        sheet: "0 1px 2px rgba(11,31,51,.05), 0 10px 26px -16px rgba(11,31,51,.22)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
        scan: { "0%": { top: "0%" }, "100%": { top: "100%" } },
        draw: { to: { strokeDashoffset: "0" } },
      },
      animation: {
        rise: "rise .45s cubic-bezier(.2,.7,.2,1) both",
        fade: "fade .3s ease both",
        scan: "scan 2.2s ease-in-out infinite alternate",
        draw: "draw 1.4s ease-out .2s forwards",
      },
    },
  },
  plugins: [],
} satisfies Config;

"use client";
import type { Severity } from "@/lib/types";

/** Severity language shared by every surface: risk red, warning sand, positive green. */
export const SEV: Record<Severity, { label: string; chip: string; bar: string; dot: string; text: string }> = {
  critical: { label: "Critical", chip: "bg-risk text-white", bar: "bg-risk", dot: "bg-risk", text: "text-risk" },
  high: { label: "High", chip: "bg-risk-soft text-risk", bar: "bg-risk/70", dot: "bg-risk/80", text: "text-risk" },
  medium: { label: "Medium", chip: "bg-warn-soft text-warn", bar: "bg-warn", dot: "bg-warn", text: "text-warn" },
  low: { label: "Low", chip: "bg-page-deep text-ink-soft", bar: "bg-ink-mute/50", dot: "bg-ink-mute", text: "text-ink-mute" },
  info: { label: "Note", chip: "bg-ok-soft text-ok", bar: "bg-ok/60", dot: "bg-ok", text: "text-ok" },
};

export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <img src="/brand/quotecheck-mark.png" width="28" height="28" alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
      <span className="flex items-baseline gap-1.5">
        <span className="text-[17px] font-semibold tracking-tight">QuoteCheck</span>
        {!compact && <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-[.08em]">AI</span>}
      </span>
    </span>
  );
}

/** Horizontal progress meter used by the confidence / coverage metrics. */
export function Meter({ value, tone = "brand" }: { value: number; tone?: "brand" | "ok" | "warn" | "risk" }) {
  const color = tone === "ok" ? "bg-ok" : tone === "warn" ? "bg-warn" : tone === "risk" ? "bg-risk" : "bg-brand";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-page-deep" role="presentation">
      <div className={`h-full rounded-full ${color} transition-[width] duration-700`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

"use client";
import type { Severity } from "@/lib/types";

export const SEV: Record<Severity, { label: string; chip: string; bar: string; dot: string }> = {
  critical: { label: "Critical", chip: "bg-pencil text-paper-card", bar: "bg-pencil", dot: "bg-pencil" },
  high: { label: "High", chip: "bg-pencil-soft text-pencil-deep", bar: "bg-pencil/70", dot: "bg-pencil/80" },
  medium: { label: "Medium", chip: "bg-amber-soft text-amber", bar: "bg-amber", dot: "bg-amber" },
  low: { label: "Low", chip: "bg-paper-deep text-ink-soft", bar: "bg-ink-mute/50", dot: "bg-ink-mute" },
  info: { label: "Note", chip: "bg-moss-soft text-moss", bar: "bg-moss/60", dot: "bg-moss" },
};

export function SevChip({ sev }: { sev: Severity }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[.14em] ${SEV[sev].chip}`}>
      {SEV[sev].label}
    </span>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect x="3" y="2" width="22" height="28" rx="2" fill="#16140F" />
        <path d="M8 10h12M8 15h12M8 20h7" stroke="#F6F1E7" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="23" cy="22" r="7.5" fill="#D63A1F" />
        <path d="M19.6 22.2l2.3 2.3 4.2-4.6" stroke="#FBF8F1" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-display text-[22px] font-semibold tracking-tight">QuoteCheck</span>
    </div>
  );
}

export function Gauge({ value, grade }: { value: number; grade: string }) {
  const r = 78, c = 2 * Math.PI * r, arc = 0.75;
  const len = c * arc;
  const color = value >= 78 ? "#2F5D3A" : value >= 62 ? "#B8791A" : "#D63A1F";
  return (
    <div className="relative mx-auto h-[220px] w-[220px]" role="img" aria-label={`Trust score ${value} out of 100, grade ${grade}`}>
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-[225deg]">
        <circle cx="100" cy="100" r={r} fill="none" stroke="#D9CFB9" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${len} ${c}`} />
        <circle cx="100" cy="100" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${len} ${c}`} strokeDashoffset={len} className="animate-draw"
          style={{ ["--to" as string]: len * (1 - value / 100), strokeDashoffset: len, animation: "none" }}
          ref={(el) => { if (el) { el.getBoundingClientRect(); el.style.transition = "stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1) .2s"; el.style.strokeDashoffset = String(len * (1 - value / 100)); } }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="eyebrow">Trust score</div>
        <div className="num font-display text-[64px] font-semibold leading-none">{value}</div>
        <div className="mt-1 font-display text-lg italic text-ink-soft">grade <span className="not-italic font-semibold" style={{ color }}>{grade}</span></div>
      </div>
    </div>
  );
}

export function SectionTitle({ n, title, sub }: { n: string; title: string; sub?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-ink pb-3">
      <div className="flex items-baseline gap-4">
        <span className="num text-sm text-pencil">{n}</span>
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      </div>
      {sub && <p className="hidden max-w-xs text-right text-sm text-ink-mute sm:block">{sub}</p>}
    </div>
  );
}

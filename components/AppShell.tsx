"use client";
import { useState } from "react";
import { Logo } from "./ui";

export type View = "dashboard" | "analyze" | "compare" | "reports" | "help";

const ICONS: Record<string, React.ReactNode> = {
  dashboard: <path d="M3 3h6v6H3zM11 3h6v4h-6zM11 9h6v8h-6zM3 11h6v6H3z" />,
  analyze: <path d="M5 3h7l4 4v10H5zM12 3v4h4M8 12l2 2 3-4" />,
  compare: <path d="M3 5h6v10H3zM11 5h6v10h-6z" />,
  reports: <path d="M4 4h9l3 3v9H4zM7 10h6M7 13h4" />,
  help: <path d="M10 3a7 7 0 100 14 7 7 0 000-14zM8 8a2 2 0 113 1.8c-.6.4-1 .9-1 1.7M10 14.2v.1" />,
};

function NavIcon({ name }: { name: keyof typeof ICONS }) {
  return <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[name]}</svg>;
}

const INDUSTRIES = ["Roofing", "HVAC", "Plumbing", "Electrical", "Painting", "Flooring", "Remodel", "Windows", "Landscaping"];

export function AppShell({ view, onView, onIndustry, tradeFocus, counts, children }: {
  view: View; onView: (v: View) => void; onIndustry: (name: string) => void; tradeFocus: string | null;
  counts: { analyses: number; review: number }; children: React.ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  const [industries, setIndustries] = useState(false);\n  const landing = view === "analyze" && counts.analyses === 0;

  const go = (v: View) => { onView(v); setMenu(false); };

  const items: { key: View; label: string; icon: keyof typeof ICONS; badge?: number }[] = [
    { key: "dashboard", label: "Dashboard", icon: "dashboard" },
    { key: "analyze", label: "Analyze Quote", icon: "analyze" },
    { key: "compare", label: "Compare Quotes", icon: "compare" },
    { key: "reports", label: "My Reports", icon: "reports", badge: counts.analyses || undefined },
  ];

  const sidebar = (
    <div className="flex h-full flex-col gap-1 px-2.5 py-4">
      <p className="px-2.5 pb-1.5 text-[10px] font-medium uppercase tracking-[.16em] text-white/55">Workspace</p>
      {items.map((it) => (
        <button key={it.key} type="button" onClick={() => go(it.key)} aria-current={view === it.key ? "page" : undefined}
          className={`focus-ring flex min-h-[38px] items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition ${view === it.key ? "bg-brand text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
          <NavIcon name={it.icon} />
          <span className="flex-1 truncate">{it.label}</span>
          {it.badge ? <span className="num rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white">{it.badge}</span> : null}
        </button>
      ))}

      <button type="button" onClick={() => setIndustries((v) => !v)} aria-expanded={industries}
        className="focus-ring mt-1 flex min-h-[38px] items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium text-white/70 transition hover:bg-white/10 hover:text-white">
        <NavIcon name="reports" />
        <span className="flex-1 truncate">Industries</span>
        <svg className={`h-4 w-4 transition-transform ${industries ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d="M5 8l5 5 5-5" /></svg>
      </button>
      {industries && (
        <div className="mb-1 ml-4 space-y-0.5 border-l border-white/15 pl-2">
          {INDUSTRIES.map((n) => (
            <button key={n} type="button" onClick={() => { onIndustry(n); setMenu(false); }}
              className={`focus-ring flex min-h-[32px] w-full items-center rounded-md px-2 text-left text-[12px] transition hover:bg-white/10 hover:text-white ${tradeFocus === n ? "text-brand-line" : "text-white/55"}`}>
              {n}
            </button>
          ))}
        </div>
      )}

      <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
        <button type="button" onClick={() => go("help")} aria-current={view === "help" ? "page" : undefined}
          className={`focus-ring flex min-h-[38px] w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] font-medium transition ${view === "help" ? "bg-brand text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
          <NavIcon name="help" />
          <span className="flex-1 truncate">Help &amp; Resources</span>
        </button>
        <p className="px-2.5 pt-2 text-[10px] leading-relaxed text-white/55">Local-first. Your PDF is read in your browser and nothing is stored.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-page">
      {landing ? (
        <header className="qc-site-header">
          <a href="/" className="qc-wordmark" aria-label="QuoteCheck home"><span className="qc-mark"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M5 19 22 5l17 14v20H5z" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round"/><path d="m14 22 7 7 16-18" fill="none" stroke="#C9232C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>Quote<span>Check</span></span></a>
          <div className="qc-private-pill"><span>♙</span> Private by default</div>
          <nav aria-label="Main navigation"><a href="#how-it-works">How It Works</a><a href="#supported-trades">Supported Trades⌄</a><a href="#about">About</a><a href="/privacy">Privacy</a></nav>
          <button type="button" className="qc-header-cta" onClick={() => document.getElementById("quote-uploader")?.scrollIntoView({behavior:"smooth",block:"center"})}>Try It Free</button>
        </header>
      ) : (
        <header className="sticky top-0 z-40 bg-shell text-white">
          <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
            <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} className="focus-ring -ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 lg:hidden"><svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d="M3 6h14M3 10h14M3 14h14" /></svg></button>
            <button type="button" onClick={() => go("dashboard")} className="focus-ring flex min-h-[36px] items-center gap-2.5 rounded-lg pr-1" aria-label="QuoteCheck AI home"><Logo /></button>
            <span className="ml-3 hidden border-l border-white/15 pl-3 text-[11px] leading-tight text-white/60 xl:block">Contractor Quote &amp; Estimate Investigator</span>
            <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Primary">{(["analyze","compare","reports"] as View[]).map((v) => <button key={v} type="button" onClick={() => go(v)} aria-current={view === v ? "page" : undefined} className={`focus-ring min-h-[34px] rounded-lg px-3 text-[12.5px] font-medium transition ${view === v ? "bg-white/12 text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}>{v === "analyze" ? "Analyze Quote" : v === "compare" ? "Compare Quotes" : "My Reports"}</button>)}</nav>
            <div className="ml-auto flex items-center gap-2 md:ml-3">{counts.analyses > 0 && <button type="button" onClick={() => go("analyze")} className="focus-ring hidden min-h-[32px] items-center gap-1.5 rounded-lg border border-white/20 px-2.5 text-[11.5px] font-medium text-white/80 transition hover:bg-white/10 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-brand-line" />Private by default</button>}<button type="button" onClick={() => go("help")} className="focus-ring min-h-[32px] rounded-lg bg-sand px-2.5 text-[11.5px] font-semibold text-sand-ink transition hover:bg-white">Help</button></div>
          </div>
        </header>
      )}

      <div className={landing ? "w-full" : "mx-auto flex w-full max-w-[1440px]"}>
        <nav aria-label="Sections" className={landing ? "hidden" : "sticky top-14 hidden h-[calc(100vh-3.5rem)] w-52 shrink-0 bg-shell lg:block"}>
          {sidebar}
        </nav>
        <main className={landing ? "w-full" : "min-w-0 flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-7"}>{children}</main>
      </div>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setMenu(false)} className="absolute inset-0 bg-shell/60 backdrop-blur-sm" />
          <div className="relative h-full w-64 max-w-[80vw] bg-shell shadow-lift">
            <div className="flex h-14 items-center justify-between border-b border-white/10 px-4 text-white">
              <Logo compact />
              <button type="button" onClick={() => setMenu(false)} aria-label="Close menu" className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10">
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M5 5l10 10M15 5L5 15" /></svg>
              </button>
            </div>
            <div className="h-[calc(100%-3.5rem)] overflow-y-auto">{sidebar}</div>
          </div>
        </div>
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  FileSearch,
  FileText,
  Lightbulb,
  ListChecks,
  LockKeyhole,
  Menu,
  MessageSquareText,
  Pencil,
  Play,
  Rocket,
  Scale,
  Search,
  ShieldCheck,
  Zap,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Brand, ReportDialog } from "@/components/quotecheck/report";
import { HeroReport } from "@/components/quotecheck/hero-report";
import { QuoteInput } from "@/components/quotecheck/quote-input";
import { samples, sampleFlagCount, trades, type Sample } from "@/lib/quotecheck-samples";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QuoteCheck | The Number on the Quote is Never the Whole Story" },
      {
        name: "description",
        content:
          "Evidence-linked review of contractor quotes, proposals and estimates. Check arithmetic, surface scope questions and see the source passages behind findings. Your PDF is analyzed in your browser.",
      },
      { property: "og:title", content: "QuoteCheck — the number is never the whole story" },
      {
        property: "og:description",
        content:
          "Look beyond the quoted price with annotated contractor quote reviews, sample comparisons, and questions worth asking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
const faqs = [
  [
    "Is my quote really private?",
    "PDF extraction, OCR, analysis, viewing, and report generation run in your browser. The original PDF and quote text are not sent to a third-party AI service.",
  ],
  [
    "How does it work? Is it AI?",
    "No. This free release uses browser-local PDF extraction and OCR plus deterministic checks for amount classification, arithmetic reconciliation, and trade-specific scope. No quote text is sent to an AI service.",
  ],
  [
    "How accurate is it?",
    "Findings include source wording and page references when the engine can identify them. PDF layout, handwriting, low-quality scans, and complex tables can affect extraction. Always check important amounts against the original quote.",
  ],
  [
    "Does it work on scanned or photographed quotes?",
    "Yes. Tesseract OCR runs locally in your browser for scanned PDF pages. OCR can misread numbers, so verify amounts against the original. The PDF viewer's search works on embedded PDF text; OCR-only text is not yet searchable inside the viewer.",
  ],
  [
    "What does it cost?",
    "QuoteCheck is currently offered free. No payment is required to analyze a quote or download a report.",
  ],
  [
    "Which trades does it understand?",
    "The analysis engine includes trade-specific expectations for roofing, HVAC, plumbing, electrical, painting, flooring, remodel/general contracting, windows and doors, and landscaping/hardscape. The depth of checks varies by trade.",
  ],
  [
    "Can I compare several bids?",
    "Yes. Add up to four PDFs in one review. QuoteCheck compares their prices, detected issues, and scope coverage. Comparisons are most useful when the bids describe substantially the same job.",
  ],
  [
    "Is this legal or financial advice?",
    "No. QuoteCheck is a careful reading aid, not legal or financial advice. Ask your contractor to clarify the scope, and consult a qualified professional for disputes or contracts.",
  ],
];
const catches = [
  [
    "01",
    "Math that doesn’t add up.",
    "Roofing",
    "“Materials subtotal: $1,840”",
    "A subtotal added on top of its own line items.",
    "apex",
  ],
  [
    "02",
    "Scope hidden in fine print.",
    "Roofing",
    "“Tear-off and disposal billed separately.”",
    "Work you expect, but your price doesn’t cover.",
    "apex",
  ],
  [
    "03",
    "Allowances that fall short.",
    "Kitchen remodel",
    "“Tile material allowance: $2 per sq. ft.”",
    "A low allowance can turn into a costly extra.",
    "kitchen",
  ],
  [
    "04",
    "Missing specifications.",
    "HVAC",
    "“One 3-ton heat pump system.”",
    "No model or efficiency rating to compare.",
    "air",
  ],
  [
    "05",
    "Pressure to sign today.",
    "Roofing",
    "“Price valid today only. 60% deposit required.”",
    "A deadline shouldn’t replace a careful review.",
    "quickfix",
  ],
  [
    "06",
    "The repairs left to you.",
    "Plumbing",
    "“Patching and painting excluded.”",
    "The job isn’t finished when the plumber leaves.",
    "plumbing",
  ],
];
function Index() {
  const [trade, setTrade] = useState("Roofing");
  const [selected, setSelected] = useState<Sample[]>([]);
  const [menu, setMenu] = useState(false);
  function openSample(id: string) {
    const sample = samples.find((item) => item.id === id);
    if (sample) setSelected([sample]);
  }
  return (
    <div className="site">
      <header className="site-header">
        <div className="page-width nav-inner">
          <a href="#" aria-label="QuoteCheck home">
            <Brand />
          </a>
          <nav
            className={menu ? "nav-links mobile-open" : "nav-links"}
            aria-label="Main navigation"
          >
            <a href="#" className="active" onClick={() => setMenu(false)}>
              Home
            </a>
            {[
              ["Analyze", "#check-quote"],
              ["Samples", "/samples"],
              ["What we check", "/what-we-check"],
              ["How it works", "/how-it-works"],
              ["FAQ", "/faq"],
            ].map(([label, href]) => (
              <a key={label} href={href} onClick={() => setMenu(false)}>
                {label}
              </a>
            ))}
          </nav>
          <span className="browser-status">
            <LockKeyhole size={14} /> Private by Default
          </span>
          <a className="btn-primary nav-cta" href="#check-quote">
            Get Started Free <ArrowRight size={15} />
          </a>
          <Button
            className="mobile-menu"
            variant="ghost"
            size="icon"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </Button>
        </div>
      </header>
      <main>
        <section className="hero-shell">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero page-width">
            <div className="hero-copy">
              <span className="eyebrow hero-eyebrow">ANALYZE • COMPARE • UNCOVER THE TRUTH</span>
              <h1>
                The Number on the Quote is <em>Never</em> the Whole Story
              </h1>
              <p>
                Review the numbers, scope and fine print in a contractor estimate. QuoteCheck checks
                arithmetic and surfaces questions worth asking—while keeping your document on your
                device.
              </p>
              <div className="hero-actions">
                <Button size="lg" asChild className="btn-glow">
                  <a href="#check-quote">
                    <Search /> Analyze Your Quote Free <ArrowRight />
                  </a>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="btn-outline-glow"
                  onClick={() => openSample("apex")}
                >
                  <Play /> Watch Demo
                </Button>
              </div>
              <ul className="trust-row" aria-label="Why people trust QuoteCheck">
                <li>
                  <ShieldCheck size={30} strokeWidth={1.5} />
                  <span>
                    Private by
                    <br />
                    Default
                  </span>
                </li>
                <li>
                  <Zap size={30} strokeWidth={1.5} />
                  <span>
                    Evidence-linked
                    <br />
                    Results
                  </span>
                </li>
                <li>
                  <LockKeyhole size={30} strokeWidth={1.5} />
                  <span>
                    Runs in Your
                    <br />
                    Browser
                  </span>
                </li>
                <li>
                  <Scale size={30} strokeWidth={1.5} />
                  <span>
                    Compare Up To
                    <br />4 Quotes
                  </span>
                </li>
              </ul>
            </div>
            <HeroReport
              onOpen={() => openSample("apex")}
              analysis={samples.find((sample) => sample.id === "apex")!.analysis}
            />
          </div>
        </section>
        <section className="feature-strip page-width" aria-label="What QuoteCheck does">
          {[
            [FileText, "Full Document Analysis", "Quotes, contracts, proposals and more"],
            [Scale, "Side-by-Side Comparison", "See the differences. Spot the risks."],
            [Lightbulb, "Smart Insights", "Evidence-linked findings and questions to ask"],
            [BarChart3, "Visual Reports", "Clear, actionable reports in seconds"],
            [Rocket, "Works Everywhere", "Desktop, tablet or mobile"],
          ].map(([Icon, title, text]) => {
            const FeatIcon = Icon as typeof FileText;
            return (
              <div className="feature" key={String(title)}>
                <FeatIcon size={34} strokeWidth={1.4} />
                <div>
                  <b>{String(title)}</b>
                  <span>{String(text)}</span>
                </div>
              </div>
            );
          })}
        </section>
        <section className="stats-band">
          <div className="page-width stats">
            <div>
              <span className="stat-value">
                0 <em>PDF bytes</em>
                <LockKeyhole size={22} />
              </span>
              <p>
                Uploaded for standard analysis.
                <br />
                Your quote stays on this device.
              </p>
            </div>
            <div>
              <span className="stat-value">
                4 <em>bids at once</em>
                <ShieldCheck size={23} />
              </span>
              <p>
                Compare prices, detected issues,
                <br />
                and scope across multiple quotes.
              </p>
            </div>
            <div>
              <span className="stat-value">
                {sampleFlagCount} <em>examples</em>
                <Pencil size={23} />
              </span>
              <p>
                Explore illustrative findings
                <br />
                from six sample quotes.
              </p>
            </div>
          </div>
        </section>
        <QuoteInput />
        <section id="samples" className="samples-section page-width">
          <div className="section-heading">
            <div>
              <span className="eyebrow">TAKE IT FOR A TEST READ</span>
              <h2>Try it on a real-looking quote.</h2>
            </div>
            <p>
              No quote handy? Pick a trade
              <br />
              and see what QuoteCheck finds.
            </p>
          </div>
          <div className="trade-tabs" role="tablist" aria-label="Sample trade">
            {trades.map((item) => (
              <Button
                role="tab"
                aria-selected={trade === item}
                variant={trade === item ? "default" : "ghost"}
                key={item}
                onClick={() => setTrade(item)}
              >
                {item}
              </Button>
            ))}
            <span className="sample-label">FICTIONAL QUOTES. REAL-WORLD ISSUES.</span>
          </div>
          <div className="sample-grid">
            {samples
              .filter((sample) => sample.trade === trade)
              .map((sample, index) => (
                <article className="sample-card" key={sample.id}>
                  <div className="sample-card-top">
                    <FileSearch size={26} strokeWidth={1.3} />
                    <span className="eyebrow">SAMPLE 0{index + 1}</span>
                  </div>
                  <h3>{sample.name}</h3>
                  <p>{sample.scope}</p>
                  <div className="sample-price">
                    <span>${sample.total.toLocaleString("en-US")}</span>
                    <span>{sample.findingCount} items to review</span>
                  </div>
                  <Button
                    variant="ghost"
                    className="sample-open"
                    onClick={() => setSelected([sample])}
                  >
                    Open sample report <ArrowUpRight />
                  </Button>
                </article>
              ))}
          </div>
          {trade === "Roofing" && (
            <Button
              variant="link"
              className="compare-button"
              onClick={() => setSelected(samples.filter((sample) => sample.trade === "Roofing"))}
            >
              Compare all three roofing bids <ArrowRight />
            </Button>
          )}
          <div className="catch-heading">
            <span className="eyebrow">WHAT WE CATCH</span>
            <h2>The things that quietly change your price.</h2>
          </div>
          <div className="catch-grid">
            {catches.map(([number, title, label, quote, description, id]) => (
              <article className="catch-item" key={number}>
                <span className="catch-number">{number}</span>
                <div>
                  <h3>{title}</h3>
                  <span className="trade-label">{label}</span>
                  <blockquote>{quote}</blockquote>
                  <p>{description}</p>
                  <Button
                    variant="link"
                    onClick={() => {
                      if (id) openSample(id);
                    }}
                  >
                    See the finding <ChevronRight size={13} />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="how-it-works" className="how-band">
          <div className="page-width">
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>Four checks a careful accountant would run.</h2>
            <div className="steps">
              {[
                [
                  FileSearch,
                  "Read.",
                  "Reads embedded PDF text and uses browser-local OCR for scanned pages.",
                ],
                [
                  ListChecks,
                  "Reconcile.",
                  "Classifies every amount as charge, subtotal, tax, total or payment, then checks each total.",
                ],
                [
                  ShieldCheck,
                  "Probe.",
                  "Finds exclusions, allowances, red flags, and the topics a quote in your trade should cover.",
                ],
                [
                  MessageSquareText,
                  "Ask.",
                  "Turns every finding into a specific question you can send the contractor.",
                ],
              ].map(([Icon, title, description], index) => {
                const StepIcon = Icon as typeof FileSearch;
                return (
                  <article key={String(title)}>
                    <div className="step-top">
                      <span>0{index + 1}</span>
                      <StepIcon size={25} strokeWidth={1.4} />
                    </div>
                    <h3>{String(title)}</h3>
                    <p>{String(description)}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section id="faq" className="faq-section page-width">
          <div>
            <span className="eyebrow">A FEW FAIR QUESTIONS</span>
            <h2>
              Questions before
              <br />
              you drop in a quote.
            </h2>
            <span className="handwritten faq-note">
              Trust starts with the details.
              <Check size={24} />
            </span>
          </div>
          <Accordion type="single" collapsible className="faq-list">
            {faqs.map(([question, answer], index) => (
              <AccordionItem value={`faq-${index}`} key={question ?? index}>
                <AccordionTrigger>{question}</AccordionTrigger>
                <AccordionContent>{answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
        <section className="closing-band">
          <div className="page-width">
            <div>
              <span className="eyebrow">A LITTLE CLARITY GOES A LONG WAY.</span>
              <h2>Know what you’re signing.</h2>
            </div>
            <Button size="lg" asChild>
              <a href="#check-quote">
                Check my quote <ArrowRight />
              </a>
            </Button>
          </div>
        </section>
      </main>
      <footer className="page-width footer">
        <div>
          <a href="#" aria-label="QuoteCheck home">
            <Brand />
          </a>
          <p>Read the quote. Not just the number.</p>
        </div>
        <div className="footer-notes">
          <p>Not legal or financial advice.</p>
          <p>
            Extraction and exclusion-detection ideas adapted from
            <br />
            the MIT-licensed BidReader project.
          </p>
          <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs" aria-label="Footer navigation">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/contact">Contact</a>
            <a href="/what-we-check">What we check</a>
          </nav>
        </div>
      </footer>
      <ReportDialog selected={selected} onClose={() => setSelected([])} />
    </div>
  );
}

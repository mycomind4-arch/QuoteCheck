import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "QuoteCheck AI — Contractor Quote & Estimate Investigator",
  description:
    "Drop in a contractor quote. QuoteCheck reconciles the math, finds what was left out, flags red flags, and writes the questions to ask. Analyzed in your browser. Optional AI review sends text to Cloudflare Workers AI. Nothing is stored.",
  icons: { icon: "/brand/quotecheck-mark.png" },
  openGraph: {
    title: "QuoteCheck AI — The number on the quote is never the whole story",
    description: "Drop in a contractor quote. QuoteCheck reconciles the math, finds what was left out, flags red flags, and writes the questions to ask.",
    images: [{ url: "/social-share-card.webp", width: 768, height: 432, alt: "QuoteCheck contractor estimate review" }],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/social-share-card.webp"] },
};

export const viewport = { themeColor: "#051D38" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

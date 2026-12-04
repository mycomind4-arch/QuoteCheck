import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz", "SOFT"], display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "QuoteCheck — know what a contractor quote really says",
  description:
    "Drop in a contractor quote. QuoteCheck reconciles the math, finds what was left out, flags red flags, and writes the questions to ask. Your quote is analyzed locally. Optional AI review sends extracted text to Cloudflare only with your permission.",
  icons: { icon: "/brand/quotecheck-mark.png" },
  openGraph: {
    title: "QuoteCheck — The number on the quote is never the whole story",
    description: "A second opinion on contractor quotes. Check the math, find missing scope, and know what to ask before you sign.",
    images: [{ url: "/social-share-card.webp", width: 768, height: 432, alt: "QuoteCheck contractor estimate review" }],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/social-share-card.webp"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}

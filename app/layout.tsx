import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuoteCheck — Understand the numbers before you sign",
  description: "Review contractor estimates, catch arithmetic discrepancies, and understand what your quote actually says."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

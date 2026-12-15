import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportDialog } from "./report";
import { samples } from "@/lib/quotecheck-samples";

describe("sample quote reports", () => {
  it("renders the full engine-generated QuoteCheck review, not a short mock findings list", () => {
    const apex = samples.find((sample) => sample.id === "apex")!;
    render(<ReportDialog selected={[apex]} onClose={vi.fn()} />);

    expect(screen.getByText("Fictional sample quote.")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /QuoteCheck report for/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Scope coverage assessment" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Price breakdown" })).toBeInTheDocument();
    expect(screen.getByText("Line-item review")).toBeInTheDocument();
    expect(screen.getAllByText("$17,550.19").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/Rotted decking, if discovered, will be billed additionally/i).length,
    ).toBeGreaterThan(0);
  });

  it("compares the three roofing examples and then shows each complete report", () => {
    const roofing = samples.filter((sample) => sample.trade === "Roofing");
    render(<ReportDialog selected={roofing} onClose={vi.fn()} />);

    expect(screen.getByText("Comparison summary")).toBeInTheDocument();
    expect(screen.getAllByText(/SUMMIT ROOFING CO/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Quote clarity").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Line-item review")).toHaveLength(3);
    expect(screen.getAllByText("Scope coverage")).toHaveLength(3);
  });
});

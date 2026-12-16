import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TaxCalculatorTool } from "../TaxCalculatorTool";
import { ElectricityBillTool } from "../ElectricityBillTool";
import { FinanceCalculatorsTool } from "../FinanceCalculatorsTool";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("TaxCalculatorTool", () => {
  it("calculates salary tax, switches to freelancer tab, and copies summary", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<TaxCalculatorTool />);

    const salaryInput = screen.getByLabelText(/Monthly Gross Salary/i);
    fireEvent.change(salaryInput, { target: { value: "300000" } });

    expect(
      screen.getByLabelText(/Take-home versus tax proportion bar/i),
    ).toBeInTheDocument();

    const copyBtn = screen.getByRole("button", { name: /Copy Summary/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Copied")).toBeInTheDocument();
    });
    expect(writeText.mock.calls[0]?.[0]).toContain("Monthly Gross:");

    fireEvent.click(
      screen.getByRole("tab", { name: /IT \/ Freelancer Export/i }),
    );
    expect(
      screen.getByText(/PSEB Registered \(0\.25%\)/i),
    ).toBeInTheDocument();
  });
});

describe("ElectricityBillTool", () => {
  it("disables Protected category above 200 units and renders breakdown bar", () => {
    render(<ElectricityBillTool />);

    const protectedBtn = screen.getByRole("button", { name: "Protected" });
    expect(protectedBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "100 units" }));
    expect(protectedBtn).not.toBeDisabled();

    expect(
      screen.getByLabelText(/Bill cost share visualization/i),
    ).toBeInTheDocument();
  });
});

describe("FinanceCalculatorsTool", () => {
  it("switches Zakat, PTA, and EMI tabs and reports clipboard fallback safely", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });

    render(<FinanceCalculatorsTool />);

    expect(screen.getByText(/Total Zakat Due/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /PTA Mobile Tax/i }));
    expect(screen.getByText(/Indicative PTA Duty/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Loan \/ Car \/ Home EMI/i }));
    expect(
      screen.getByLabelText(/Principal versus markup bar/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Copy Summary/i }));
    await waitFor(() => {
      expect(screen.getByText(/Clipboard Unavailable/i)).toBeInTheDocument();
    });
  });
});

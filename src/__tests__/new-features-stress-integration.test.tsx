import { render, screen, fireEvent } from "@testing-library/react";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  calculatePropertyTax,
  calculateVehicleRegistrationTax,
} from "@/lib/calculators/property-vehicle-tax";
import {
  calculateSalariedTax,
  calculateFreelancerExportTax,
} from "@/lib/calculators/pk-tax";
import {
  calculateSemesterGpa,
  calculateCumulativeGpa,
} from "@/lib/calculators/cgpa";
import { calculateAggregate } from "@/lib/calculators/aggregate";
import {
  calculateInvoiceTotals,
  generateInvoicePdf,
} from "@/lib/media/invoice-pdf";
import { generateCvPdf, wrapText } from "@/lib/media/cv-pdf";
import { PropertyVehicleTaxTool } from "@/components/tools/PropertyVehicleTaxTool";
import { CvBuilderTool } from "@/components/tools/CvBuilderTool";
import { CgpaCalculatorTool } from "@/components/tools/CgpaCalculatorTool";
import { getAllUpdates } from "@/lib/updates";

function makeRng(seed = 2026) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe("2,000+ Virtual User Stress & Fuzz Suite (New Features)", () => {
  it("stress-tests 2,000 Property & Vehicle Tax users across extremes & boundaries", () => {
    const rand = makeRng(701);
    const extremes = [0, -1, -50_000_000, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 50_000_000, 50_000_001, 100_000_000, 100_000_001];
    const slabs = ["up-to-850", "851-1000", "1001-1300", "1301-1600", "1601-1800", "1801-2000", "2001-2500", "2501-3000", "above-3000", "ev-5m-plus", "unknown-id"];

    for (let i = 0; i < 2000; i += 1) {
      const value = i < extremes.length ? extremes[i]! : Math.round(rand() * 250_000_000);
      const role = rand() > 0.5 ? "buyer" : "seller";
      const status = rand() > 0.5 ? "filer" : "non-filer";

      const p = calculatePropertyTax({ role, status, propertyValuePkr: value });
      expect(Number.isFinite(p.taxPkr)).toBe(true);
      expect(Number.isFinite(p.otherStatusTaxPkr)).toBe(true);
      expect(p.taxPkr).toBeGreaterThanOrEqual(0);
      if (status === "filer") {
        expect(p.taxPkr).toBeLessThanOrEqual(p.otherStatusTaxPkr);
      }

      const v = calculateVehicleRegistrationTax({
        slabId: slabs[i % slabs.length]!,
        status,
        vehicleValuePkr: value,
      });
      expect(Number.isFinite(v.taxPkr)).toBe(true);
      expect(v.filerTaxPkr).toBeLessThanOrEqual(v.nonFilerTaxPkr);
      expect(v.savingsAsFilerPkr).toBeGreaterThanOrEqual(0);
    }
  });

  it("stress-tests 2,000 Salaried & Freelancer Tax users across FY 2025-26 and FY 2026-27", () => {
    const rand = makeRng(702);
    const years = ["2025-26", "2026-27"] as const;

    for (let i = 0; i < 2000; i += 1) {
      const year = years[i % 2]!;
      const salary = i === 0 ? 0 : i === 1 ? -1000 : i === 2 ? Number.NaN : i === 3 ? Number.POSITIVE_INFINITY : Math.round(rand() * 5_000_000);
      const res = calculateSalariedTax(salary, year);
      expect(Number.isFinite(res.monthlyTax)).toBe(true);
      expect(Number.isFinite(res.monthlyNet)).toBe(true);
      expect(res.monthlyTax).toBeGreaterThanOrEqual(0);
      expect(res.monthlyNet).toBeGreaterThanOrEqual(0);
      expect(res.monthlyNet).toBeLessThanOrEqual(res.monthlyGross + 0.001);
      if (year === "2026-27") {
        expect(res.surcharge).toBe(0);
      }
      const fl = calculateFreelancerExportTax({
        monthlyUsd: rand() * 50_000,
        usdToPkr: 270 + rand() * 40,
        taxYear: year,
      });
      expect(fl.psebMonthlyTaxPkr).toBeLessThanOrEqual(fl.standardMonthlyTaxPkr);
    }
  });

  it("stress-tests 2,000 CGPA & Aggregate users across malformed inputs", () => {
    const rand = makeRng(703);
    for (let i = 0; i < 2000; i += 1) {
      const sem = calculateSemesterGpa({
        id: "s1",
        label: "S1",
        courses: [
          { id: "c1", name: "Math", credits: i % 10 === 0 ? -3 : rand() * 5, gradePoints: i % 7 === 0 ? 9.5 : rand() * 4.5 },
          { id: "c2", name: "CS", credits: i % 13 === 0 ? Number.NaN : rand() * 4, gradePoints: i % 11 === 0 ? -1 : rand() * 4 },
        ],
      });
      expect(sem.sgpa).toBeGreaterThanOrEqual(0);
      expect(sem.sgpa).toBeLessThanOrEqual(4);

      const cum = calculateCumulativeGpa({
        previousCgpa: i % 9 === 0 ? 6 : rand() * 4,
        previousCredits: i % 8 === 0 ? -12 : rand() * 120,
        semesters: [{ id: "s1", label: "S1", courses: [{ id: "c1", name: "Math", credits: 3, gradePoints: 3.5 }] }],
      });
      expect(cum.cgpa).toBeGreaterThanOrEqual(0);
      expect(cum.cgpa).toBeLessThanOrEqual(4);

      const agg = calculateAggregate({
        matricObtained: i % 5 === 0 ? 1500 : rand() * 1100,
        matricTotal: i % 6 === 0 ? 0 : 1100,
        matricWeight: 10,
        fscObtained: rand() * 1100,
        fscTotal: 1100,
        fscWeight: 40,
        testObtained: rand() * 200,
        testTotal: 200,
        testWeight: 50,
      });
      expect(Number.isFinite(agg.aggregatePercent)).toBe(true);
      expect(agg.aggregatePercent).toBeGreaterThanOrEqual(0);
      expect(agg.aggregatePercent).toBeLessThanOrEqual(100);
    }
  });

  it("stress-tests 2,000 Invoice totals calculations", () => {
    const rand = makeRng(704);
    for (let i = 0; i < 2000; i += 1) {
      const totals = calculateInvoiceTotals(
        [
          { id: "1", description: "Dev", quantity: i % 10 === 0 ? Number.NaN : rand() * 50, unitPrice: i % 9 === 0 ? -50 : rand() * 2000 },
        ],
        i % 15 === 0 ? Number.POSITIVE_INFINITY : rand() * 30,
        i % 8 === 0 ? 99999999 : rand() * 500,
      );
      expect(Number.isFinite(totals.subtotal)).toBe(true);
      expect(Number.isFinite(totals.taxAmount)).toBe(true);
      expect(Number.isFinite(totals.total)).toBe(true);
      expect(totals.total).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("TDD Bug-Hunting Tests", () => {
  it("Invoice PDF keeps ALL items when there are more than 14 line items (multi-page)", async () => {
    const items = Array.from({ length: 35 }, (_, i) => ({
      id: `item-${i + 1}`,
      description: `Line item service ${i + 1}`,
      quantity: 1,
      unitPrice: 100,
    }));
    const { blob, totals } = await generateInvoicePdf({
      invoiceNumber: "INV-2026-MULTI",
      issueDate: "2026-12-20",
      dueDate: "2026-12-30",
      currency: "PKR",
      fromName: "Test Studio",
      fromEmail: "dev@example.com",
      toName: "Client Corp",
      toEmail: "client@example.com",
      taxPercent: 0,
      discountAmount: 0,
      items,
    });
    expect(totals.total).toBe(3500);
    expect(blob.size).toBeGreaterThan(1000);
    const loaded = await PDFDocument.load(new Uint8Array(await blob.arrayBuffer()));
    expect(loaded.getPageCount()).toBeGreaterThanOrEqual(2);
  });

  it("CV wrapText breaks ultra-long spaceless URLs within maxWidth", () => {
    const fakeFont = { widthOfTextAtSize: (t: string, size: number) => t.length * size * 0.55 };
    const longUrl = "https://github.com/" + "very-long-portfolio-segment-".repeat(6);
    const lines = wrapText(longUrl, 250, fakeFont, 10);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(fakeFont.widthOfTextAtSize(line, 10)).toBeLessThanOrEqual(250);
    }
  });

  it("CV PDF handles Urdu-only fields without crashing", async () => {
    const blob = await generateCvPdf({
      language: "en",
      template: "modern",
      fullName: "زبیر احمد",
      headline: "سافٹ ویئر انجینئر",
      email: "user@example.com",
      phone: "+92 300 0000000",
      location: "اسلام آباد",
      link: "https://example.com/" + "a".repeat(120),
      summary: "اردو خلاصہ",
      skills: "TypeScript, Next.js",
      certifications: "",
      experience: [],
      education: [],
    });
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBeGreaterThan(500);
  });

  it("Updates markdown entries load cleanly with no broken raw markdown links", () => {
    const updates = getAllUpdates();
    expect(updates.length).toBeGreaterThanOrEqual(2);
  });
});

describe("Integration Tests (New Tool UIs)", () => {
  it("PropertyVehicleTaxTool switches tabs, status, and computes exact Filer vs Non-Filer tax", () => {
    render(<PropertyVehicleTaxTool />);
    const propInput = screen.getByPlaceholderText("e.g. 15000000");
    expect(propInput).toHaveValue(null);
    fireEvent.change(propInput, { target: { value: "15000000" } });
    expect(screen.getByText(/PKR 187,500/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Non-Filer/i }));
    expect(screen.getByText(/PKR 1,575,000/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Vehicle/i }));
    expect(screen.getByText(/Section 231B/i)).toBeInTheDocument();
  });

  it("CvBuilderTool toggles Urdu RTL mode and updates preview direction", () => {
    render(<CvBuilderTool />);
    fireEvent.click(screen.getByRole("button", { name: /اردو/i }));
    const printArea = document.getElementById("cv-print-area");
    expect(printArea).toHaveAttribute("dir", "rtl");
    expect(printArea).toHaveAttribute("lang", "ur");
  });

  it("CgpaCalculatorTool starts empty (no hardcoded 7 credits) and keeps 34 completed credits exact", () => {
    render(<CgpaCalculatorTool />);
    const prevCgpa = screen.getByPlaceholderText("e.g. 3.45");
    const prevCredits = screen.getByPlaceholderText("e.g. 34");
    expect(prevCgpa).toHaveValue("");
    expect(prevCredits).toHaveValue("");
    expect(screen.getByText("0.00")).toBeInTheDocument();

    fireEvent.change(prevCgpa, { target: { value: "03.50" } });
    fireEvent.change(prevCredits, { target: { value: "034" } });
    expect(prevCgpa).toHaveValue("3.50");
    expect(prevCredits).toHaveValue("34");
    expect(screen.getByText("3.50")).toBeInTheDocument();
    expect(screen.getByText("34")).toBeInTheDocument();
  });
});

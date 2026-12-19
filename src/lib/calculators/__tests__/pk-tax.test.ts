import { describe, expect, it } from "vitest";
import {
  calculateFreelancerExportTax,
  calculateSalariedTax,
  DEFAULT_TAX_YEAR,
  getTaxYearConfig,
  TAX_YEAR_KEYS,
} from "@/lib/calculators/pk-tax";

describe("Pakistan Tax Calculators", () => {
  it("loads year-keyed tax configs with 2026-27 as default", () => {
    expect(DEFAULT_TAX_YEAR).toBe("2026-27");
    expect(TAX_YEAR_KEYS).toContain("2025-26");
    expect(TAX_YEAR_KEYS).toContain("2026-27");
    expect(getTaxYearConfig("2026-27").salariedSlabs).toHaveLength(8);
    expect(getTaxYearConfig("2026-27").surchargeRatePercent).toBe(0);
    expect(getTaxYearConfig("2025-26").salariedSlabs).toHaveLength(6);
    expect(getTaxYearConfig("2025-26").surchargeRatePercent).toBe(9);
  });

  it("computes FY 2025-26 slabs and applies 9% surcharge above PKR 10M", () => {
    const exempt = calculateSalariedTax(50_000, "2025-26");
    expect(exempt.annualTax).toBe(0);
    expect(exempt.monthlyNet).toBe(50_000);

    const lowSlab = calculateSalariedTax(100_000, "2025-26");
    expect(lowSlab.annualTax).toBe(6_000);
    expect(lowSlab.monthlyTax).toBe(500);

    const highEarner = calculateSalariedTax(1_000_000, "2025-26");
    expect(highEarner.surcharge).toBeGreaterThan(0);
    expect(highEarner.annualTax).toBe(
      highEarner.slabBaseTax + highEarner.surcharge,
    );
  });

  it("computes FY 2026-27 Finance Act 2026 slabs with no salaried surcharge", () => {
    const mid = calculateSalariedTax(250_000, "2026-27"); // 3,000,000/yr -> 116,000 + 20% of 800,000 = 276,000
    expect(mid.annualTax).toBe(276_000);
    expect(mid.monthlyTax).toBe(23_000);
    expect(mid.surcharge).toBe(0);

    const upper = calculateSalariedTax(500_000, "2026-27"); // 6,000,000/yr -> 976,000 + 32% of 400,000 = 1,104,000
    expect(upper.annualTax).toBe(1_104_000);
    expect(upper.surcharge).toBe(0);

    const highEarner = calculateSalariedTax(1_000_000, "2026-27"); // 12,000,000/yr -> 1,424,000 + 35% of 5,000,000 = 3,174,000
    expect(highEarner.annualTax).toBe(3_174_000);
    expect(highEarner.surcharge).toBe(0);
  });

  it("compares 0.25% PSEB vs 1% export remittance tax", () => {
    const res = calculateFreelancerExportTax({
      monthlyUsd: 1000,
      usdToPkr: 280,
      taxYear: "2026-27",
    });
    expect(res.monthlyGrossPkr).toBe(280_000);
    expect(res.psebMonthlyTaxPkr).toBe(700);
    expect(res.standardMonthlyTaxPkr).toBe(2_800);
    expect(res.annualSavingsWithPsebPkr).toBe(25_200);
  });
});

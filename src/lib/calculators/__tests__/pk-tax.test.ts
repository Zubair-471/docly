import { describe, expect, it } from "vitest";
import {
  calculateFreelancerExportTax,
  calculateSalariedTax,
} from "@/lib/calculators/pk-tax";

describe("Pakistan Tax Calculators", () => {
  it("computes 0 tax up to PKR 600,000/yr and applies 1% on 600k-1.2M slab", () => {
    const exempt = calculateSalariedTax(50_000);
    expect(exempt.annualTax).toBe(0);
    expect(exempt.monthlyNet).toBe(50_000);

    const lowSlab = calculateSalariedTax(100_000); // 1,200,000/yr -> 1% of 600,000 = 6,000/yr (500/mo)
    expect(lowSlab.annualTax).toBe(6_000);
    expect(lowSlab.monthlyTax).toBe(500);
  });

  it("applies 9% surcharge when annual salary exceeds PKR 10,000,000", () => {
    const highEarner = calculateSalariedTax(1_000_000); // 12,000,000/yr
    expect(highEarner.surcharge).toBeGreaterThan(0);
    expect(highEarner.annualTax).toBe(
      highEarner.slabBaseTax + highEarner.surcharge,
    );
  });

  it("compares 0.25% PSEB vs 1% export remittance tax", () => {
    const res = calculateFreelancerExportTax({
      monthlyUsd: 1000,
      usdToPkr: 280,
    });
    expect(res.monthlyGrossPkr).toBe(280_000);
    expect(res.psebMonthlyTaxPkr).toBe(700);
    expect(res.standardMonthlyTaxPkr).toBe(2_800);
    expect(res.annualSavingsWithPsebPkr).toBe(25_200);
  });
});

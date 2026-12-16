import { describe, expect, it } from "vitest";
import {
  calculateLoanEmi,
  calculateZakat,
  estimatePtaDuty,
  SILVER_NISAB_GRAMS,
} from "@/lib/calculators/finance";

describe("Finance Calculators", () => {
  it("checks Nisab threshold and calculates 2.5% Zakat", () => {
    const below = calculateZakat({
      cashAndBankPkr: 50_000,
      goldGrams: 0,
      goldRatePerGramPkr: 23_000,
      silverGrams: 0,
      silverRatePerGramPkr: 300,
      investmentsAndStockPkr: 0,
      shortTermDebtsPkr: 0,
      nisabStandard: "silver",
    });
    expect(below.isEligible).toBe(false);
    expect(below.zakatDuePkr).toBe(0);

    const eligible = calculateZakat({
      cashAndBankPkr: SILVER_NISAB_GRAMS * 300 + 100_000,
      goldGrams: 0,
      goldRatePerGramPkr: 23_000,
      silverGrams: 0,
      silverRatePerGramPkr: 300,
      investmentsAndStockPkr: 0,
      shortTermDebtsPkr: 0,
      nisabStandard: "silver",
    });
    expect(eligible.isEligible).toBe(true);
    expect(eligible.zakatDuePkr).toBeCloseTo(
      eligible.netZakatableWealthPkr * 0.025,
      2,
    );
  });

  it("estimates lower PTA duty on Passport than CNIC", () => {
    const cnic = estimatePtaDuty({
      phoneValueUsd: 400,
      usdToPkr: 278,
      registrationType: "cnic",
    });
    const passport = estimatePtaDuty({
      phoneValueUsd: 400,
      usdToPkr: 278,
      registrationType: "passport",
    });
    expect(passport.estimatedDutyPkr).toBeLessThan(cnic.estimatedDutyPkr);
  });

  it("computes reducing-balance EMI and handles 0% markup", () => {
    const zeroMarkup = calculateLoanEmi({
      principal: 120_000,
      annualRatePercent: 0,
      months: 12,
    });
    expect(zeroMarkup.monthlyEmi).toBe(10_000);
    expect(zeroMarkup.totalMarkup).toBe(0);

    const financed = calculateLoanEmi({
      principal: 1_000_000,
      annualRatePercent: 18,
      months: 24,
    });
    expect(financed.monthlyEmi).toBeGreaterThan(49_000);
    expect(financed.totalMarkup).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from "vitest";
import { calculateElectricityBill } from "@/lib/calculators/electricity-bill";

describe("calculateElectricityBill", () => {
  it("uses protected slabs for <= 200 units when selected", () => {
    const res = calculateElectricityBill({
      units: 150,
      category: "protected",
      fcaPerUnitPkr: 0,
      fixedChargesPkr: 0,
      tvFeePkr: 35,
      gstPercent: 18,
      electricityDutyPercent: 1.5,
    });

    expect(res.category).toBe("protected");
    expect(res.slabLines).toHaveLength(2);
    expect(res.estimatedTotalBill).toBeGreaterThan(res.baseEnergyCost);
  });

  it("switches to unprotected slabs automatically above 200 units", () => {
    const res = calculateElectricityBill({
      units: 250,
      category: "protected",
      fcaPerUnitPkr: 2,
      fixedChargesPkr: 200,
      tvFeePkr: 35,
      gstPercent: 18,
      electricityDutyPercent: 1.5,
    });

    expect(res.category).toBe("unprotected");
    expect(res.slabLines).toHaveLength(3);
    expect(res.fcaTotal).toBe(500);
  });
});

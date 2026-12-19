import { describe, expect, it } from "vitest";
import {
  calculatePropertyTax,
  calculateVehicleRegistrationTax,
} from "../property-vehicle-tax";

describe("Property & Vehicle Tax Calculator", () => {
  it("computes flat filer and non-filer rates for Section 236C seller", () => {
    const filer = calculatePropertyTax({ role: "seller", status: "filer", propertyValuePkr: 10_000_000 });
    expect(filer.ratePercent).toBe(2.75);
    expect(filer.taxPkr).toBe(275_000);

    const nonFiler = calculatePropertyTax({ role: "seller", status: "non-filer", propertyValuePkr: 10_000_000 });
    expect(nonFiler.ratePercent).toBe(11.5);
    expect(nonFiler.taxPkr).toBe(1_150_000);
  });

  it("computes flat filer and tiered non-filer rates for Section 236K buyer", () => {
    const filer = calculatePropertyTax({ role: "buyer", status: "filer", propertyValuePkr: 60_000_000 });
    expect(filer.ratePercent).toBe(1.25);
    expect(filer.taxPkr).toBe(750_000);

    const nonFilerMid = calculatePropertyTax({ role: "buyer", status: "non-filer", propertyValuePkr: 60_000_000 });
    expect(nonFilerMid.ratePercent).toBe(14.5);

    const nonFilerHigh = calculatePropertyTax({ role: "buyer", status: "non-filer", propertyValuePkr: 120_000_000 });
    expect(nonFilerHigh.ratePercent).toBe(18.5);
  });

  it("computes Section 231B vehicle registration tax with 3x non-filer multiplier", () => {
    const res = calculateVehicleRegistrationTax({
      slabId: "1301-1600",
      status: "filer",
      vehicleValuePkr: 5_000_000,
    });
    expect(res.filerTaxPkr).toBe(100_000);
    expect(res.nonFilerTaxPkr).toBe(300_000);
    expect(res.savingsAsFilerPkr).toBe(200_000);
  });
});

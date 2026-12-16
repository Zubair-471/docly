export type ConsumerCategory = "protected" | "unprotected";

export interface ElectricitySlabLine {
  label: string;
  units: number;
  ratePkr: number;
  costPkr: number;
}

export interface ElectricityBillInput {
  units: number;
  category: ConsumerCategory;
  fcaPerUnitPkr: number;
  fixedChargesPkr: number;
  tvFeePkr: number;
  gstPercent: number;
  electricityDutyPercent: number;
}

export interface ElectricityBillBreakdown {
  units: number;
  category: ConsumerCategory;
  slabLines: ElectricitySlabLine[];
  baseEnergyCost: number;
  fcaTotal: number;
  fixedCharges: number;
  electricityDuty: number;
  gstAmount: number;
  tvFee: number;
  estimatedTotalBill: number;
  effectivePerUnitRate: number;
}

/**
 * Reference Pakistani residential energy tariff slabs (configurable base estimator).
 * Protected applies to <= 200 units; > 200 units automatically uses unprotected slabs.
 */
export function calculateElectricityBill(
  input: ElectricityBillInput,
): ElectricityBillBreakdown {
  const units = Math.max(0, Math.round(Number.isFinite(input.units) ? input.units : 0));
  const effectiveCategory: ConsumerCategory =
    units > 200 ? "unprotected" : input.category;

  const slabLines: ElectricitySlabLine[] = [];
  let remaining = units;

  if (effectiveCategory === "protected") {
    const u1 = Math.min(remaining, 100);
    if (u1 > 0) {
      slabLines.push({
        label: "1–100 Units (Protected)",
        units: u1,
        ratePkr: 10.54,
        costPkr: u1 * 10.54,
      });
      remaining -= u1;
    }
    const u2 = Math.min(remaining, 100);
    if (u2 > 0) {
      slabLines.push({
        label: "101–200 Units (Protected)",
        units: u2,
        ratePkr: 13.01,
        costPkr: u2 * 13.01,
      });
    }
  } else {
    const tiers: readonly { cap: number; rate: number; label: string }[] = [
      { cap: 100, rate: 22.44, label: "1–100 Units (Unprotected)" },
      { cap: 100, rate: 28.91, label: "101–200 Units" },
      { cap: 100, rate: 33.1, label: "201–300 Units" },
      { cap: 400, rate: 37.99, label: "301–700 Units" },
      { cap: Number.POSITIVE_INFINITY, rate: 42.72, label: "Above 700 Units" },
    ];

    for (const tier of tiers) {
      if (remaining <= 0) break;
      const chunk = Math.min(remaining, tier.cap);
      slabLines.push({
        label: tier.label,
        units: chunk,
        ratePkr: tier.rate,
        costPkr: chunk * tier.rate,
      });
      remaining -= chunk;
    }
  }

  const baseEnergyCost = slabLines.reduce((acc, s) => acc + s.costPkr, 0);
  const fcaTotal = units * (Number.isFinite(input.fcaPerUnitPkr) ? input.fcaPerUnitPkr : 0);
  const fixedCharges = Math.max(0, Number.isFinite(input.fixedChargesPkr) ? input.fixedChargesPkr : 0);
  const tvFee = units > 0 ? Math.max(0, Number.isFinite(input.tvFeePkr) ? input.tvFeePkr : 0) : 0;

  const dutyRate = Math.max(0, Number.isFinite(input.electricityDutyPercent) ? input.electricityDutyPercent : 0) / 100;
  const gstRate = Math.max(0, Number.isFinite(input.gstPercent) ? input.gstPercent : 0) / 100;

  const electricityDuty = Math.max(0, baseEnergyCost * dutyRate);
  const taxableBase = Math.max(0, baseEnergyCost + fcaTotal + fixedCharges + electricityDuty);
  const gstAmount = taxableBase * gstRate;

  const estimatedTotalBill = Math.max(
    0,
    baseEnergyCost + fcaTotal + fixedCharges + electricityDuty + gstAmount + tvFee,
  );

  return {
    units,
    category: effectiveCategory,
    slabLines,
    baseEnergyCost,
    fcaTotal,
    fixedCharges,
    electricityDuty,
    gstAmount,
    tvFee,
    estimatedTotalBill,
    effectivePerUnitRate: units > 0 ? estimatedTotalBill / units : 0,
  };
}

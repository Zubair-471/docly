import tariffData from "@/data/electricity-tariffs.json";

export type ConsumerCategory = "protected" | "unprotected";

export const ELECTRICITY_TARIFF_METADATA = {
  lastVerified: tariffData.lastVerified,
  sourceLabel: tariffData.sourceLabel,
  sourceUrl: tariffData.sourceUrl,
  protectedCapUnits: tariffData.protectedCapUnits,
} as const;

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
    units > tariffData.protectedCapUnits ? "unprotected" : input.category;

  const slabLines: ElectricitySlabLine[] = [];
  let remaining = units;

  const activeTiers =
    effectiveCategory === "protected"
      ? tariffData.protectedSlabs
      : tariffData.unprotectedSlabs;

  for (const tier of activeTiers) {
    if (remaining <= 0) break;
    const cap = tier.cap ?? Number.POSITIVE_INFINITY;
    const chunk = Math.min(remaining, cap);
    slabLines.push({
      label: tier.label,
      units: chunk,
      ratePkr: tier.ratePkr,
      costPkr: chunk * tier.ratePkr,
    });
    remaining -= chunk;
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

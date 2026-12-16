export interface TaxSlab {
  minExclusive: number;
  maxInclusive: number;
  baseTax: number;
  ratePercent: number;
  label: string;
}

/**
 * Reference Pakistan FY 2025-26 Salaried Individual Income Tax Slabs.
 * Includes 9% surcharge on income tax when annual taxable salary exceeds PKR 10,000,000.
 */
export const PK_SALARIED_SLABS_FY25_26: readonly TaxSlab[] = [
  {
    minExclusive: 0,
    maxInclusive: 600_000,
    baseTax: 0,
    ratePercent: 0,
    label: "Up to PKR 600,000 (0%)",
  },
  {
    minExclusive: 600_000,
    maxInclusive: 1_200_000,
    baseTax: 0,
    ratePercent: 1,
    label: "PKR 600,001 – 1,200,000 (1% above 600k)",
  },
  {
    minExclusive: 1_200_000,
    maxInclusive: 2_200_000,
    baseTax: 6_000,
    ratePercent: 11,
    label: "PKR 1,200,001 – 2,200,000 (6,000 + 11%)",
  },
  {
    minExclusive: 2_200_000,
    maxInclusive: 3_200_000,
    baseTax: 116_000,
    ratePercent: 23,
    label: "PKR 2,200,001 – 3,200,000 (116,000 + 23%)",
  },
  {
    minExclusive: 3_200_000,
    maxInclusive: 4_100_000,
    baseTax: 346_000,
    ratePercent: 30,
    label: "PKR 3,200,001 – 4,100,000 (346,000 + 30%)",
  },
  {
    minExclusive: 4_100_000,
    maxInclusive: Number.POSITIVE_INFINITY,
    baseTax: 616_000,
    ratePercent: 35,
    label: "Above PKR 4,100,000 (616,000 + 35%)",
  },
] as const;

export interface SalariedTaxResult {
  monthlyGross: number;
  annualGross: number;
  slabBaseTax: number;
  surcharge: number;
  annualTax: number;
  monthlyTax: number;
  monthlyNet: number;
  annualNet: number;
  effectiveRatePercent: number;
  matchedSlabLabel: string;
}

export function calculateSalariedTax(
  monthlyGrossPkr: number,
): SalariedTaxResult {
  const safeMonthly = Math.max(
    0,
    Number.isFinite(monthlyGrossPkr) ? monthlyGrossPkr : 0,
  );
  const annualGross = safeMonthly * 12;

  const slab =
    PK_SALARIED_SLABS_FY25_26.find(
      (s) => annualGross > s.minExclusive && annualGross <= s.maxInclusive,
    ) ?? PK_SALARIED_SLABS_FY25_26[0]!;

  const taxableExcess = Math.max(0, annualGross - slab.minExclusive);
  const slabBaseTax = slab.baseTax + (taxableExcess * slab.ratePercent) / 100;
  const surcharge = annualGross > 10_000_000 ? slabBaseTax * 0.09 : 0;
  const annualTax = slabBaseTax + surcharge;
  const monthlyTax = annualTax / 12;

  return {
    monthlyGross: safeMonthly,
    annualGross,
    slabBaseTax,
    surcharge,
    annualTax,
    monthlyTax,
    monthlyNet: Math.max(0, safeMonthly - monthlyTax),
    annualNet: Math.max(0, annualGross - annualTax),
    effectiveRatePercent:
      annualGross > 0 ? Number(((annualTax / annualGross) * 100).toFixed(2)) : 0,
    matchedSlabLabel: slab.label,
  };
}

export interface FreelancerExportTaxResult {
  monthlyUsd: number;
  usdToPkr: number;
  monthlyGrossPkr: number;
  annualGrossPkr: number;
  psebRatePercent: number;
  standardRatePercent: number;
  psebMonthlyTaxPkr: number;
  standardMonthlyTaxPkr: number;
  annualSavingsWithPsebPkr: number;
  psebMonthlyNetPkr: number;
  standardMonthlyNetPkr: number;
}

export function calculateFreelancerExportTax(params: {
  monthlyUsd: number;
  usdToPkr: number;
}): FreelancerExportTaxResult {
  const safeUsd = Math.max(
    0,
    Number.isFinite(params.monthlyUsd) ? params.monthlyUsd : 0,
  );
  const safeRate = Math.max(
    1,
    Number.isFinite(params.usdToPkr) ? params.usdToPkr : 278,
  );

  const monthlyGrossPkr = safeUsd * safeRate;
  const annualGrossPkr = monthlyGrossPkr * 12;

  const psebRatePercent = 0.25;
  const standardRatePercent = 1.0;

  const psebMonthlyTaxPkr = monthlyGrossPkr * (psebRatePercent / 100);
  const standardMonthlyTaxPkr = monthlyGrossPkr * (standardRatePercent / 100);
  const annualSavingsWithPsebPkr =
    (standardMonthlyTaxPkr - psebMonthlyTaxPkr) * 12;

  return {
    monthlyUsd: safeUsd,
    usdToPkr: safeRate,
    monthlyGrossPkr,
    annualGrossPkr,
    psebRatePercent,
    standardRatePercent,
    psebMonthlyTaxPkr,
    standardMonthlyTaxPkr,
    annualSavingsWithPsebPkr,
    psebMonthlyNetPkr: monthlyGrossPkr - psebMonthlyTaxPkr,
    standardMonthlyNetPkr: monthlyGrossPkr - standardMonthlyTaxPkr,
  };
}

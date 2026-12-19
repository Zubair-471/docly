import pkTaxData from "@/data/pk-tax-rates.json";

export interface TaxSlab {
  minExclusive: number;
  maxInclusive: number;
  baseTax: number;
  ratePercent: number;
  label: string;
}

export type TaxYearKey = keyof typeof pkTaxData.taxYears;

export interface TaxYearConfig {
  key: TaxYearKey;
  fiscalYear: string;
  effectiveFrom: string;
  effectiveTo: string;
  lastVerified: string;
  sourceLabel: string;
  sourceUrl: string;
  surchargeThresholdPkr: number | null;
  surchargeRatePercent: number;
  freelancerRates: {
    psebPercent: number;
    standardPercent: number;
    defaultUsdToPkr: number;
  };
  salariedSlabs: readonly TaxSlab[];
}

export const DEFAULT_TAX_YEAR: TaxYearKey =
  pkTaxData.defaultTaxYear as TaxYearKey;

export const TAX_YEAR_KEYS: readonly TaxYearKey[] = (
  Object.keys(pkTaxData.taxYears) as TaxYearKey[]
).sort((a, b) => b.localeCompare(a));

export const TAX_YEARS: Record<TaxYearKey, TaxYearConfig> = {
  "2025-26": {
    ...pkTaxData.taxYears["2025-26"],
    key: "2025-26",
    salariedSlabs: pkTaxData.taxYears["2025-26"].salariedSlabs.map((slab) => ({
      minExclusive: slab.minExclusive,
      maxInclusive: slab.maxInclusive ?? Number.POSITIVE_INFINITY,
      baseTax: slab.baseTax,
      ratePercent: slab.ratePercent,
      label: slab.label,
    })),
  },
  "2026-27": {
    ...pkTaxData.taxYears["2026-27"],
    key: "2026-27",
    salariedSlabs: pkTaxData.taxYears["2026-27"].salariedSlabs.map((slab) => ({
      minExclusive: slab.minExclusive,
      maxInclusive: slab.maxInclusive ?? Number.POSITIVE_INFINITY,
      baseTax: slab.baseTax,
      ratePercent: slab.ratePercent,
      label: slab.label,
    })),
  },
};

export function isTaxYearKey(value: unknown): value is TaxYearKey {
  return typeof value === "string" && value in TAX_YEARS;
}

export function getTaxYearConfig(
  taxYear: TaxYearKey = DEFAULT_TAX_YEAR,
): TaxYearConfig {
  return TAX_YEARS[taxYear] ?? TAX_YEARS[DEFAULT_TAX_YEAR];
}

export const PK_TAX_METADATA = {
  fiscalYear: TAX_YEARS[DEFAULT_TAX_YEAR].fiscalYear,
  lastVerified: TAX_YEARS[DEFAULT_TAX_YEAR].lastVerified,
  sourceLabel: TAX_YEARS[DEFAULT_TAX_YEAR].sourceLabel,
  sourceUrl: TAX_YEARS[DEFAULT_TAX_YEAR].sourceUrl,
} as const;

export const PK_SALARIED_SLABS_FY25_26: readonly TaxSlab[] =
  TAX_YEARS["2025-26"].salariedSlabs;

export interface SalariedTaxResult {
  taxYear: TaxYearKey;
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
  taxYear: TaxYearKey = DEFAULT_TAX_YEAR,
): SalariedTaxResult {
  const config = getTaxYearConfig(taxYear);
  const safeMonthly = Math.max(
    0,
    Number.isFinite(monthlyGrossPkr) ? monthlyGrossPkr : 0,
  );
  const annualGross = safeMonthly * 12;

  const slab =
    config.salariedSlabs.find(
      (s) => annualGross > s.minExclusive && annualGross <= s.maxInclusive,
    ) ?? config.salariedSlabs[0]!;

  const taxableExcess = Math.max(0, annualGross - slab.minExclusive);
  const slabBaseTax = slab.baseTax + (taxableExcess * slab.ratePercent) / 100;
  const surcharge =
    config.surchargeThresholdPkr !== null &&
    config.surchargeRatePercent > 0 &&
    annualGross > config.surchargeThresholdPkr
      ? slabBaseTax * (config.surchargeRatePercent / 100)
      : 0;
  const annualTax = slabBaseTax + surcharge;
  const monthlyTax = annualTax / 12;

  return {
    taxYear: config.key,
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
  taxYear: TaxYearKey;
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
  taxYear?: TaxYearKey;
}): FreelancerExportTaxResult {
  const config = getTaxYearConfig(params.taxYear);
  const safeUsd = Math.max(
    0,
    Number.isFinite(params.monthlyUsd) ? params.monthlyUsd : 0,
  );
  const safeRate = Math.max(
    1,
    Number.isFinite(params.usdToPkr)
      ? params.usdToPkr
      : config.freelancerRates.defaultUsdToPkr,
  );

  const monthlyGrossPkr = safeUsd * safeRate;
  const annualGrossPkr = monthlyGrossPkr * 12;

  const psebRatePercent = config.freelancerRates.psebPercent;
  const standardRatePercent = config.freelancerRates.standardPercent;

  const psebMonthlyTaxPkr = monthlyGrossPkr * (psebRatePercent / 100);
  const standardMonthlyTaxPkr = monthlyGrossPkr * (standardRatePercent / 100);
  const annualSavingsWithPsebPkr =
    (standardMonthlyTaxPkr - psebMonthlyTaxPkr) * 12;

  return {
    taxYear: config.key,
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

export interface SalaryIncrementImpactResult {
  currentMonthlyGross: number;
  currentMonthlyNet: number;
  newMonthlyGross: number;
  newMonthlyNet: number;
  grossRaiseMonthly: number;
  netRaiseMonthly: number;
  incrementalTaxMonthly: number;
  netCapturePercent: number;
}

export function calculateSalaryIncrementImpact(
  currentMonthlyGrossPkr: number,
  incrementPercent: number,
  taxYear: TaxYearKey = DEFAULT_TAX_YEAR,
): SalaryIncrementImpactResult {
  const safeCurrent = Math.max(
    0,
    Number.isFinite(currentMonthlyGrossPkr) ? currentMonthlyGrossPkr : 0,
  );
  const safePct = Math.max(
    0,
    Number.isFinite(incrementPercent) ? incrementPercent : 0,
  );

  const before = calculateSalariedTax(safeCurrent, taxYear);
  const newMonthlyGross = safeCurrent * (1 + safePct / 100);
  const after = calculateSalariedTax(newMonthlyGross, taxYear);

  const grossRaiseMonthly = Math.max(0, after.monthlyGross - before.monthlyGross);
  const netRaiseMonthly = after.monthlyNet - before.monthlyNet;
  const incrementalTaxMonthly = Math.max(0, after.monthlyTax - before.monthlyTax);
  const netCapturePercent =
    grossRaiseMonthly > 0
      ? Number(((netRaiseMonthly / grossRaiseMonthly) * 100).toFixed(1))
      : 100;

  return {
    currentMonthlyGross: before.monthlyGross,
    currentMonthlyNet: before.monthlyNet,
    newMonthlyGross: after.monthlyGross,
    newMonthlyNet: after.monthlyNet,
    grossRaiseMonthly,
    netRaiseMonthly,
    incrementalTaxMonthly,
    netCapturePercent,
  };
}

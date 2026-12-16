export type NisabStandard = "silver" | "gold";

export interface ZakatInput {
  cashAndBankPkr: number;
  goldGrams: number;
  goldRatePerGramPkr: number;
  silverGrams: number;
  silverRatePerGramPkr: number;
  investmentsAndStockPkr: number;
  shortTermDebtsPkr: number;
  nisabStandard: NisabStandard;
}

export interface ZakatResult {
  totalAssetsPkr: number;
  netZakatableWealthPkr: number;
  nisabThresholdPkr: number;
  isEligible: boolean;
  zakatDuePkr: number;
}

export const GOLD_NISAB_GRAMS = 87.48;
export const SILVER_NISAB_GRAMS = 612.36;

function safeNonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function calculateZakat(input: ZakatInput): ZakatResult {
  const cash = safeNonNegative(input.cashAndBankPkr);
  const goldVal =
    safeNonNegative(input.goldGrams) * safeNonNegative(input.goldRatePerGramPkr);
  const silverVal =
    safeNonNegative(input.silverGrams) *
    safeNonNegative(input.silverRatePerGramPkr);
  const investments = safeNonNegative(input.investmentsAndStockPkr);
  const debts = safeNonNegative(input.shortTermDebtsPkr);

  const totalAssetsPkr = cash + goldVal + silverVal + investments;
  const netZakatableWealthPkr = Math.max(0, totalAssetsPkr - debts);

  const nisabThresholdPkr =
    input.nisabStandard === "gold"
      ? GOLD_NISAB_GRAMS * safeNonNegative(input.goldRatePerGramPkr)
      : SILVER_NISAB_GRAMS * safeNonNegative(input.silverRatePerGramPkr);

  const isEligible =
    nisabThresholdPkr > 0 && netZakatableWealthPkr >= nisabThresholdPkr;

  return {
    totalAssetsPkr,
    netZakatableWealthPkr,
    nisabThresholdPkr,
    isEligible,
    zakatDuePkr: isEligible ? netZakatableWealthPkr * 0.025 : 0,
  };
}

export type PtaRegistrationType = "cnic" | "passport";

export interface PtaEstimateResult {
  phoneValueUsd: number;
  usdToPkr: number;
  registrationType: PtaRegistrationType;
  estimatedDutyPkr: number;
  estimatedTierLabel: string;
}

/**
 * Estimates indicative Pakistan PTA mobile registration duty tiers based on customs USD value.
 * Exact PSIDs depend on FBR/PTA model valuation and active SROs.
 */
export function estimatePtaDuty(params: {
  phoneValueUsd: number;
  usdToPkr: number;
  registrationType: PtaRegistrationType;
}): PtaEstimateResult {
  const usd = safeNonNegative(params.phoneValueUsd);
  const rate = Math.max(1, safeNonNegative(params.usdToPkr) || 278);

  let baseUsdEstimate = 0;
  let tierLabel = "";

  if (usd <= 30) {
    baseUsdEstimate = params.registrationType === "passport" ? 4 : 6;
    tierLabel = "Entry Tier (≤ $30)";
  } else if (usd <= 100) {
    baseUsdEstimate = params.registrationType === "passport" ? 18 : 24;
    tierLabel = "Budget Tier ($31 – $100)";
  } else if (usd <= 200) {
    baseUsdEstimate = params.registrationType === "passport" ? 48 : 65;
    tierLabel = "Mid-Low Tier ($101 – $200)";
  } else if (usd <= 350) {
    baseUsdEstimate = params.registrationType === "passport" ? 85 : 115;
    tierLabel = "Mid Tier ($201 – $350)";
  } else if (usd <= 500) {
    baseUsdEstimate = params.registrationType === "passport" ? 150 : 195;
    tierLabel = "Upper-Mid Tier ($351 – $500)";
  } else {
    baseUsdEstimate =
      params.registrationType === "passport"
        ? Math.max(210, usd * 0.34)
        : Math.max(265, usd * 0.42);
    tierLabel = "Flagship Tier (> $500)";
  }

  return {
    phoneValueUsd: usd,
    usdToPkr: rate,
    registrationType: params.registrationType,
    estimatedDutyPkr: Math.round(baseUsdEstimate * rate),
    estimatedTierLabel: tierLabel,
  };
}

export interface LoanEmiResult {
  principal: number;
  annualRatePercent: number;
  months: number;
  monthlyEmi: number;
  totalPayment: number;
  totalMarkup: number;
}

export function calculateLoanEmi(params: {
  principal: number;
  annualRatePercent: number;
  months: number;
}): LoanEmiResult {
  const principal = safeNonNegative(params.principal);
  const annualRatePercent = safeNonNegative(params.annualRatePercent);
  const months = Math.max(1, Math.round(safeNonNegative(params.months) || 12));

  if (principal === 0) {
    return {
      principal: 0,
      annualRatePercent,
      months,
      monthlyEmi: 0,
      totalPayment: 0,
      totalMarkup: 0,
    };
  }

  if (annualRatePercent === 0) {
    return {
      principal,
      annualRatePercent,
      months,
      monthlyEmi: principal / months,
      totalPayment: principal,
      totalMarkup: 0,
    };
  }

  const r = annualRatePercent / 12 / 100;
  const factor = (1 + r) ** months;
  const monthlyEmi = (principal * r * factor) / (factor - 1);
  const totalPayment = monthlyEmi * months;
  const totalMarkup = Math.max(0, totalPayment - principal);

  return {
    principal,
    annualRatePercent,
    months,
    monthlyEmi,
    totalPayment,
    totalMarkup,
  };
}

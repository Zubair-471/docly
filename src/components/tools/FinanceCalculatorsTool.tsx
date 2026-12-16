"use client";

import { useState } from "react";
import { formatPKR } from "@/lib/download";
import {
  calculateLoanEmi,
  calculateZakat,
  estimatePtaDuty,
  GOLD_NISAB_GRAMS,
  SILVER_NISAB_GRAMS,
  type NisabStandard,
  type PtaRegistrationType,
} from "@/lib/calculators/finance";
import { CopySummaryButton } from "./CopySummaryButton";

type FinanceTab = "zakat" | "pta" | "emi";

export function FinanceCalculatorsTool() {
  const [tab, setTab] = useState<FinanceTab>("zakat");

  // Zakat state
  const [cash, setCash] = useState(500_000);
  const [goldGrams, setGoldGrams] = useState(0);
  const [goldRate, setGoldRate] = useState(23_500);
  const [silverGrams, setSilverGrams] = useState(0);
  const [silverRate, setSilverRate] = useState(290);
  const [investments, setInvestments] = useState(0);
  const [debts, setDebts] = useState(0);
  const [nisabStandard, setNisabStandard] = useState<NisabStandard>("silver");

  // PTA state
  const [phoneUsd, setPhoneUsd] = useState(350);
  const [ptaUsdRate, setPtaUsdRate] = useState(278);
  const [ptaRegType, setPtaRegType] = useState<PtaRegistrationType>("cnic");

  // EMI state
  const [principal, setPrincipal] = useState(2_000_000);
  const [annualRate, setAnnualRate] = useState(16);
  const [months, setMonths] = useState(36);

  const zakat = calculateZakat({
    cashAndBankPkr: cash,
    goldGrams,
    goldRatePerGramPkr: goldRate,
    silverGrams,
    silverRatePerGramPkr: silverRate,
    investmentsAndStockPkr: investments,
    shortTermDebtsPkr: debts,
    nisabStandard,
  });

  const pta = estimatePtaDuty({
    phoneValueUsd: phoneUsd,
    usdToPkr: ptaUsdRate,
    registrationType: ptaRegType,
  });

  const emi = calculateLoanEmi({
    principal,
    annualRatePercent: annualRate,
    months,
  });

  const emiPrincipalPct =
    emi.totalPayment > 0
      ? Math.max(0, Math.min(100, (principal / emi.totalPayment) * 100))
      : 100;
  const emiMarkupPct = Math.max(0, 100 - emiPrincipalPct);

  const zakatSummaryText = [
    "FixMyDocs Zakat Summary (2.5%)",
    `Net Zakatable Wealth: ${formatPKR(zakat.netZakatableWealthPkr)}`,
    `Nisab (${nisabStandard}): ${formatPKR(zakat.nisabThresholdPkr)}`,
    `Status: ${zakat.isEligible ? "Zakat Applicable" : "Below Nisab"}`,
    `Total Zakat Due: ${formatPKR(zakat.zakatDuePkr)}`,
  ].join("\n");

  const ptaSummaryText = [
    "FixMyDocs PTA Mobile Tax Estimate",
    `Phone Customs Value: USD ${phoneUsd} @ PKR ${ptaUsdRate}`,
    `Registration: ${ptaRegType.toUpperCase()} (${pta.estimatedTierLabel})`,
    `Indicative Duty: ${formatPKR(pta.estimatedDutyPkr)}`,
  ].join("\n");

  const emiSummaryText = [
    "FixMyDocs Loan / Car / Home EMI Summary",
    `Principal: ${formatPKR(principal)} @ ${annualRate}% APR for ${months} months`,
    `Monthly Installment: ${formatPKR(emi.monthlyEmi)}`,
    `Total Markup: ${formatPKR(emi.totalMarkup)} | Total Payable: ${formatPKR(emi.totalPayment)}`,
  ].join("\n");

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Finance calculator selector"
        className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
      >
        {(
          [
            { id: "zakat", label: "Zakat Calculator (2.5%)" },
            { id: "pta", label: "PTA Mobile Tax Estimator" },
            { id: "emi", label: "Loan / Car / Home EMI" },
          ] satisfies { id: FinanceTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === item.id
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "zakat" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:grid-cols-2">
            <label className="block text-xs sm:col-span-2">
              <span className="font-semibold">Cash &amp; Bank Balances (PKR)</span>
              <input
                type="number"
                min={0}
                value={cash}
                onChange={(e) => setCash(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Gold Owned (grams)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={goldGrams}
                onChange={(e) => setGoldGrams(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Gold Rate (PKR / gram)</span>
              <input
                type="number"
                min={0}
                value={goldRate}
                onChange={(e) => setGoldRate(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Silver Owned (grams)</span>
              <input
                type="number"
                min={0}
                step={1}
                value={silverGrams}
                onChange={(e) => setSilverGrams(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Silver Rate (PKR / gram)</span>
              <input
                type="number"
                min={0}
                value={silverRate}
                onChange={(e) => setSilverRate(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">
                Investments / Business Stock (PKR)
              </span>
              <input
                type="number"
                min={0}
                value={investments}
                onChange={(e) => setInvestments(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Short-Term Liabilities (PKR)</span>
              <input
                type="number"
                min={0}
                value={debts}
                onChange={(e) => setDebts(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>

            <div className="sm:col-span-2">
              <span className="text-xs font-semibold">Nisab Threshold Basis</span>
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setNisabStandard("silver")}
                  aria-pressed={nisabStandard === "silver"}
                  className={`min-h-8 flex-1 rounded-lg border px-3 py-1 text-xs font-medium ${
                    nisabStandard === "silver"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  Silver ({SILVER_NISAB_GRAMS} g)
                </button>
                <button
                  type="button"
                  onClick={() => setNisabStandard("gold")}
                  aria-pressed={nisabStandard === "gold"}
                  className={`min-h-8 flex-1 rounded-lg border px-3 py-1 text-xs font-medium ${
                    nisabStandard === "gold"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  Gold ({GOLD_NISAB_GRAMS} g)
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-[var(--text-secondary)]">
                Total Zakat Due (2.5%)
              </div>
              <CopySummaryButton text={zakatSummaryText} />
            </div>
            <div className="text-3xl font-bold text-[var(--accent-primary)]">
              {formatPKR(zakat.zakatDuePkr)}
            </div>
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Net Wealth</span>
                <span className="font-semibold">
                  {formatPKR(zakat.netZakatableWealthPkr)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-[var(--text-secondary)]">
                  Nisab Threshold
                </span>
                <span className="font-semibold">
                  {formatPKR(zakat.nisabThresholdPkr)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-[var(--text-secondary)]">Status</span>
                <span className="font-semibold">
                  {zakat.isEligible ? "Zakat Applicable" : "Below Nisab"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "pta" && (
        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <label className="block text-xs">
              <span className="font-semibold">Phone Customs Value (USD)</span>
              <input
                type="number"
                min={0}
                value={phoneUsd}
                onChange={(e) => setPhoneUsd(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">USD → PKR Rate</span>
              <input
                type="number"
                min={1}
                value={ptaUsdRate}
                onChange={(e) => setPtaUsdRate(Number(e.target.value) || 278)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
            <div>
              <span className="text-xs font-semibold">Registration Type</span>
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPtaRegType("cnic")}
                  aria-pressed={ptaRegType === "cnic"}
                  className={`min-h-9 flex-1 rounded-lg border text-xs font-medium ${
                    ptaRegType === "cnic"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  CNIC
                </button>
                <button
                  type="button"
                  onClick={() => setPtaRegType("passport")}
                  aria-pressed={ptaRegType === "passport"}
                  className={`min-h-9 flex-1 rounded-lg border text-xs font-medium ${
                    ptaRegType === "passport"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  Passport
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[var(--text-secondary)]">
                Indicative PTA Duty ({pta.estimatedTierLabel})
              </div>
              <CopySummaryButton text={ptaSummaryText} />
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--accent-primary)]">
              {formatPKR(pta.estimatedDutyPkr)}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              This is a tier-based estimate. Final exact PSID amounts depend on
              FBR/PTA model valuation and active SROs—dial <code>*8484#</code>{" "}
              or check PTA DIRBS before payment.
            </p>
          </div>
        </div>
      )}

      {tab === "emi" && (
        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <label className="block text-xs">
              <span className="font-semibold">Loan / Financed Amount (PKR)</span>
              <input
                type="number"
                min={0}
                step={50000}
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Annual Markup / APR (%)</span>
              <input
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Tenure (Months)</span>
              <input
                type="number"
                min={1}
                max={360}
                value={months}
                onChange={(e) =>
                  setMonths(Math.max(1, Number(e.target.value) || 12))
                }
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3 tabular-nums">
              <div className="rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5">
                <div className="text-xs text-[var(--text-secondary)]">
                  Monthly Installment
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--accent-primary)]">
                  {formatPKR(emi.monthlyEmi)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="text-xs text-[var(--text-secondary)]">
                  Total Markup
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {formatPKR(emi.totalMarkup)}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div className="text-xs text-[var(--text-secondary)]">
                  Total Payable
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {formatPKR(emi.totalPayment)}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  Principal vs. Total Markup Split
                </span>
                <CopySummaryButton text={emiSummaryText} />
              </div>
              <div
                className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
                aria-label="Principal versus markup bar"
              >
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all"
                  style={{ width: `${emiPrincipalPct.toFixed(1)}%` }}
                />
                <div
                  className="h-full bg-amber-500/80 transition-all"
                  style={{ width: `${emiMarkupPct.toFixed(1)}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
                <span>Principal: {emiPrincipalPct.toFixed(1)}%</span>
                <span>Total Markup: {emiMarkupPct.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

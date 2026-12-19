"use client";

import { useEffect, useState } from "react";
import { formatPKR } from "@/lib/download";
import { selectZeroOnFocus, stripLeadingZeros } from "@/lib/input-helpers";
import {
  calculateLoanEmi,
  calculateZakat,
  estimatePtaDuty,
  GOLD_NISAB_GRAMS,
  PTA_DUTY_METADATA,
  SILVER_NISAB_GRAMS,
  type NisabStandard,
  type PtaRegistrationType,
} from "@/lib/calculators/finance";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { CopySummaryButton } from "./CopySummaryButton";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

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

  useRestoredToolPrefs(
    "finance-calculators",
    {
      tab: "zakat" as FinanceTab,
      nisabStandard: "silver" as NisabStandard,
      ptaUsdRate: 278,
    },
    (saved) => {
      if (saved.tab === "pta" || saved.tab === "emi") setTab(saved.tab);
      if (saved.nisabStandard === "gold" || saved.nisabStandard === "silver") {
        setNisabStandard(saved.nisabStandard);
      }
      if (Number.isFinite(saved.ptaUsdRate) && saved.ptaUsdRate > 0) {
        setPtaUsdRate(saved.ptaUsdRate);
      }
    },
  );

  useEffect(() => {
    saveToolPrefs("finance-calculators", { tab, nisabStandard, ptaUsdRate });
  }, [tab, nisabStandard, ptaUsdRate]);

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
    "Docly Zakat Summary (2.5%)",
    `Net Zakatable Wealth: ${formatPKR(zakat.netZakatableWealthPkr)}`,
    `Nisab (${nisabStandard}): ${formatPKR(zakat.nisabThresholdPkr)}`,
    `Status: ${zakat.isEligible ? "Zakat Applicable" : "Below Nisab"}`,
    `Total Zakat Due: ${formatPKR(zakat.zakatDuePkr)}`,
  ].join("\n");

  const ptaSummaryText = [
    "Docly PTA Mobile Tax Estimate",
    `Phone Customs Value: USD ${phoneUsd} @ PKR ${ptaUsdRate}`,
    `Registration: ${ptaRegType.toUpperCase()} (${pta.estimatedTierLabel})`,
    `Indicative Duty: ${formatPKR(pta.estimatedDutyPkr)}`,
  ].join("\n");

  const emiSummaryText = [
    "Docly Loan / Car / Home EMI Summary",
    `Principal: ${formatPKR(principal)} @ ${annualRate}% APR for ${months} months`,
    `Monthly Installment: ${formatPKR(emi.monthlyEmi)}`,
    `Total Markup: ${formatPKR(emi.totalMarkup)} | Total Payable: ${formatPKR(emi.totalPayment)}`,
  ].join("\n");

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Finance calculator selector"
        className="studio-card inline-flex flex-wrap gap-1.5 rounded-2xl p-1"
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
          <div className="studio-card grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
            <label className="block text-xs sm:col-span-2">
              <span className="font-semibold">Cash &amp; Bank Balances (PKR)</span>
              <input
                type="number"
                min={0}
                value={cash}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setCash(Number(stripLeadingZeros(e.currentTarget)) || 0)}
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
                onFocus={selectZeroOnFocus}
                onChange={(e) => setGoldGrams(Number(stripLeadingZeros(e.currentTarget)) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Gold Rate (PKR / gram)</span>
              <input
                type="number"
                min={0}
                value={goldRate}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setGoldRate(Number(stripLeadingZeros(e.currentTarget)) || 0)}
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
                onFocus={selectZeroOnFocus}
                onChange={(e) => setSilverGrams(Number(stripLeadingZeros(e.currentTarget)) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Silver Rate (PKR / gram)</span>
              <input
                type="number"
                min={0}
                value={silverRate}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setSilverRate(Number(stripLeadingZeros(e.currentTarget)) || 0)}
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
                onFocus={selectZeroOnFocus}
                onChange={(e) => setInvestments(Number(stripLeadingZeros(e.currentTarget)) || 0)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">Short-Term Liabilities (PKR)</span>
              <input
                type="number"
                min={0}
                value={debts}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setDebts(Number(stripLeadingZeros(e.currentTarget)) || 0)}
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

          <div className="studio-card space-y-4 rounded-2xl p-5 tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[var(--text-secondary)]">
                Total Zakat Due (2.5%)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopySummaryButton text={zakatSummaryText} />
                <WhatsAppShareButton message={zakatSummaryText} label="Share" />
              </div>
            </div>
            <div className="text-3xl font-bold text-[var(--accent-link)]">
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
          <div className="studio-card space-y-4 rounded-2xl p-5">
            <label className="block text-xs">
              <span className="font-semibold">Phone Customs Value (USD)</span>
              <input
                type="number"
                min={0}
                value={phoneUsd}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setPhoneUsd(Number(stripLeadingZeros(e.currentTarget)) || 0)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold">USD → PKR Rate</span>
              <input
                type="number"
                min={1}
                value={ptaUsdRate}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setPtaUsdRate(Number(stripLeadingZeros(e.currentTarget)) || 278)}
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

          <div className="studio-card rounded-2xl p-5 tabular-nums">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[var(--text-secondary)]">
                Indicative PTA Duty ({pta.estimatedTierLabel})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CopySummaryButton text={ptaSummaryText} />
                <WhatsAppShareButton message={ptaSummaryText} label="Share" />
              </div>
            </div>
            <div className="mt-2 text-3xl font-bold text-[var(--accent-link)]">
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
          <div className="studio-card space-y-4 rounded-2xl p-5">
            <label className="block text-xs">
              <span className="font-semibold">Loan / Financed Amount (PKR)</span>
              <input
                type="number"
                min={0}
                step={50000}
                value={principal}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setPrincipal(Number(stripLeadingZeros(e.currentTarget)) || 0)}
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
                onFocus={selectZeroOnFocus}
                onChange={(e) => setAnnualRate(Number(stripLeadingZeros(e.currentTarget)) || 0)}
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
                onFocus={selectZeroOnFocus}
                onChange={(e) =>
                  setMonths(Math.max(1, Number(stripLeadingZeros(e.currentTarget)) || 12))
                }
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold"
              />
            </label>
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3 tabular-nums">
              <div className="studio-card rounded-2xl border-[var(--accent-primary)] p-5">
                <div className="text-xs text-[var(--text-secondary)]">
                  Monthly Installment
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--accent-link)]">
                  {formatPKR(emi.monthlyEmi)}
                </div>
              </div>
              <div className="studio-card rounded-2xl p-5">
                <div className="text-xs text-[var(--text-secondary)]">
                  Total Markup
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {formatPKR(emi.totalMarkup)}
                </div>
              </div>
              <div className="studio-card rounded-2xl p-5">
                <div className="text-xs text-[var(--text-secondary)]">
                  Total Payable
                </div>
                <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {formatPKR(emi.totalPayment)}
                </div>
              </div>
            </div>

            <div className="studio-card rounded-2xl p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  Principal vs. Total Markup Split
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <CopySummaryButton text={emiSummaryText} />
                  <WhatsAppShareButton message={emiSummaryText} label="Share" />
                </div>
              </div>
              <div
                role="img"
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
      <p className="text-xs text-[var(--text-secondary)]">
        PTA tier &amp; Nisab reference last verified:{" "}
        <time dateTime={PTA_DUTY_METADATA.lastVerified}>
          {PTA_DUTY_METADATA.lastVerified}
        </time>{" "}
        · Source:{" "}
        <a
          href={PTA_DUTY_METADATA.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[var(--accent-link)] underline"
        >
          {PTA_DUTY_METADATA.sourceLabel}
        </a>
      </p>
    </div>
  );
}

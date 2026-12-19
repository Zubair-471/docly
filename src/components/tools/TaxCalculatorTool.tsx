"use client";

import { useEffect, useState } from "react";
import { formatPKR } from "@/lib/download";
import { selectZeroOnFocus, stripLeadingZeros } from "@/lib/input-helpers";
import {
  calculateFreelancerExportTax,
  calculateSalariedTax,
  calculateSalaryIncrementImpact,
  DEFAULT_TAX_YEAR,
  getTaxYearConfig,
  isTaxYearKey,
  TAX_YEAR_KEYS,
  type TaxYearKey,
} from "@/lib/calculators/pk-tax";
import { TaxHelpCta } from "@/components/monetization/TaxHelpCta";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { CopySummaryButton } from "./CopySummaryButton";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

type TaxMode = "salaried" | "freelancer";

export function TaxCalculatorTool() {
  const [taxYear, setTaxYear] = useState<TaxYearKey>(DEFAULT_TAX_YEAR);
  const [mode, setMode] = useState<TaxMode>("salaried");
  const [monthlySalary, setMonthlySalary] = useState(150_000);
  const [incrementPercent, setIncrementPercent] = useState(15);
  const [monthlyUsd, setMonthlyUsd] = useState(1_500);
  const [usdRate, setUsdRate] = useState(278);

  useRestoredToolPrefs(
    "tax-calculator",
    {
      taxYear: DEFAULT_TAX_YEAR as string,
      mode: "salaried" as TaxMode,
      monthlySalary: 150_000,
      incrementPercent: 15,
      monthlyUsd: 1_500,
      usdRate: 278,
    },
    (saved) => {
      if (isTaxYearKey(saved.taxYear)) {
        setTaxYear(saved.taxYear);
      }
      setMode(saved.mode === "freelancer" ? "freelancer" : "salaried");
      if (Number.isFinite(saved.monthlySalary) && saved.monthlySalary > 0) {
        setMonthlySalary(saved.monthlySalary);
      }
      if (Number.isFinite(saved.incrementPercent)) {
        setIncrementPercent(saved.incrementPercent);
      }
      if (Number.isFinite(saved.monthlyUsd) && saved.monthlyUsd > 0) {
        setMonthlyUsd(saved.monthlyUsd);
      }
      if (Number.isFinite(saved.usdRate) && saved.usdRate > 0) {
        setUsdRate(saved.usdRate);
      }
    },
  );

  useEffect(() => {
    saveToolPrefs("tax-calculator", {
      taxYear,
      mode,
      monthlySalary,
      incrementPercent,
      monthlyUsd,
      usdRate,
    });
  }, [taxYear, mode, monthlySalary, incrementPercent, monthlyUsd, usdRate]);

  const yearConfig = getTaxYearConfig(taxYear);
  const salaried = calculateSalariedTax(monthlySalary, taxYear);
  const incrementImpact = calculateSalaryIncrementImpact(
    monthlySalary,
    incrementPercent,
    taxYear,
  );
  const freelancer = calculateFreelancerExportTax({
    monthlyUsd,
    usdToPkr: usdRate,
    taxYear,
  });

  const salariedNetPct =
    salaried.monthlyGross > 0
      ? Math.max(0, Math.min(100, (salaried.monthlyNet / salaried.monthlyGross) * 100))
      : 100;
  const salariedTaxPct = Math.max(0, 100 - salariedNetPct);

  const salariedSummaryText = [
    `Docly Pakistan Salary Tax Summary (${yearConfig.fiscalYear} Reference)`,
    `Monthly Gross: ${formatPKR(salaried.monthlyGross)}`,
    `Monthly Tax: ${formatPKR(salaried.monthlyTax)} (${salaried.effectiveRatePercent.toFixed(1)}%)`,
    `Monthly Take-Home: ${formatPKR(salaried.monthlyNet)}`,
    `Annual Gross: ${formatPKR(salaried.annualGross)} | Annual Net: ${formatPKR(salaried.annualNet)}`,
    "Estimate only, not tax advice.",
  ].join("\n");

  const freelancerSummaryText = [
    `Docly Pakistan IT / Freelancer Export Tax Summary (${yearConfig.fiscalYear})`,
    `Monthly Export Earnings: USD ${monthlyUsd.toLocaleString()} @ PKR ${usdRate}`,
    `Gross PKR: ${formatPKR(freelancer.monthlyGrossPkr)}`,
    `PSEB (${freelancer.psebRatePercent}%) Tax: ${formatPKR(freelancer.psebMonthlyTaxPkr)} | Take-Home: ${formatPKR(freelancer.psebMonthlyNetPkr)}`,
    `Standard (${freelancer.standardRatePercent}%) Tax: ${formatPKR(freelancer.standardMonthlyTaxPkr)} | Annual PSEB Savings: ${formatPKR(freelancer.annualSavingsWithPsebPkr)}`,
  ].join("\n");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Tax calculator mode"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              setMode((prev) => (prev === "salaried" ? "freelancer" : "salaried"));
              const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
              const nextIdx = mode === "salaried" ? 1 : 0;
              buttons[nextIdx]?.focus();
            }
          }}
          className="studio-card inline-flex rounded-2xl p-1"
        >
          <button
            id="tax-tab-salaried"
            type="button"
            role="tab"
            aria-selected={mode === "salaried"}
            aria-controls="tax-panel-salaried"
            tabIndex={mode === "salaried" ? 0 : -1}
            onClick={() => setMode("salaried")}
            className={`min-h-11 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              mode === "salaried"
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Salaried Individual
          </button>
          <button
            id="tax-tab-freelancer"
            type="button"
            role="tab"
            aria-selected={mode === "freelancer"}
            aria-controls="tax-panel-freelancer"
            tabIndex={mode === "freelancer" ? 0 : -1}
            onClick={() => setMode("freelancer")}
            className={`min-h-11 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              mode === "freelancer"
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            IT / Freelancer Export
          </button>
        </div>

        <label className="studio-card inline-flex items-center gap-2 rounded-2xl px-3.5 py-1.5 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">
            Tax Year
          </span>
          <select
            value={taxYear}
            onChange={(e) => {
              const next = e.target.value;
              if (isTaxYearKey(next)) setTaxYear(next);
            }}
            className="min-h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          >
            {TAX_YEAR_KEYS.map((key) => (
              <option key={key} value={key}>
                {getTaxYearConfig(key).fiscalYear}
              </option>
            ))}
          </select>
        </label>
      </div>

      {mode === "salaried" ? (
        <div
          id="tax-panel-salaried"
          role="tabpanel"
          aria-labelledby="tax-tab-salaried"
          className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]"
        >
          <div className="studio-card space-y-4 rounded-2xl p-5">
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Monthly Gross Salary (PKR)
              </span>
              <input
                type="number"
                min={0}
                step={5000}
                value={monthlySalary}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setMonthlySalary(Number(stripLeadingZeros(e.currentTarget)) || 0)}
                className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
              />
            </label>

            <div className="flex flex-wrap gap-1.5">
              {[80_000, 150_000, 250_000, 500_000, 1_000_000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMonthlySalary(val)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)]"
                >
                  {val >= 1_000_000
                    ? `${val / 1_000_000}M`
                    : `${(val / 1000).toLocaleString()}k`}
                </button>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Matched Slab: <strong>{salaried.matchedSlabLabel}</strong>
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3 tabular-nums">
              <div className="studio-card rounded-2xl p-4">
                <div className="text-xs text-[var(--text-secondary)]">
                  Monthly Tax
                </div>
                <div className="mt-1 text-xl font-bold text-red-600 dark:text-red-400">
                  {formatPKR(salaried.monthlyTax)}
                </div>
              </div>
              <div className="studio-card rounded-2xl p-4">
                <div className="text-xs text-[var(--text-secondary)]">
                  Monthly Take-Home
                </div>
                <div className="mt-1 text-xl font-bold text-[var(--accent-link)]">
                  {formatPKR(salaried.monthlyNet)}
                </div>
              </div>
              <div className="studio-card rounded-2xl p-4">
                <div className="text-xs text-[var(--text-secondary)]">
                  Effective Rate
                </div>
                <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                  {salaried.effectiveRatePercent.toFixed(1)}%
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-secondary)]">
              Estimate only, not tax advice. Verify final payroll deductions and
              returns on FBR IRIS.
            </p>

            <div className="studio-card rounded-2xl p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Annual Summary ({yearConfig.fiscalYear} Reference Slabs)
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <CopySummaryButton text={salariedSummaryText} />
                  <WhatsAppShareButton message={salariedSummaryText} label="Share" />
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                <div
                  role="img"
                  className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
                  aria-label="Take-home versus tax proportion bar"
                >
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-all"
                    style={{ width: `${salariedNetPct.toFixed(1)}%` }}
                  />
                  <div
                    className="h-full bg-red-500/80 transition-all"
                    style={{ width: `${salariedTaxPct.toFixed(1)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[var(--text-secondary)] tabular-nums">
                  <span>Take-Home: {salariedNetPct.toFixed(1)}%</span>
                  <span>Income Tax: {salariedTaxPct.toFixed(1)}%</span>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-4 tabular-nums">
                <div>
                  <dt className="text-[var(--text-secondary)]">Annual Gross</dt>
                  <dd className="mt-0.5 font-semibold">
                    {formatPKR(salaried.annualGross)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">Slab Tax</dt>
                  <dd className="mt-0.5 font-semibold">
                    {formatPKR(salaried.slabBaseTax)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">
                    {yearConfig.surchargeRatePercent > 0 &&
                    yearConfig.surchargeThresholdPkr !== null
                      ? `${yearConfig.surchargeRatePercent}% Surcharge (>${(
                          yearConfig.surchargeThresholdPkr / 1_000_000
                        ).toFixed(0)}M)`
                      : "Surcharge (Salaried)"}
                  </dt>
                  <dd className="mt-0.5 font-semibold">
                    {yearConfig.surchargeRatePercent > 0
                      ? formatPKR(salaried.surcharge)
                      : "Abolished"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-secondary)]">Annual Net</dt>
                  <dd className="mt-0.5 font-semibold text-[var(--accent-link)]">
                    {formatPKR(salaried.annualNet)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      <th className="py-1.5 pr-3">Reference Annual Slab</th>
                      <th className="py-1.5">Base + Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {yearConfig.salariedSlabs.map((s) => (
                      <tr
                        key={s.label}
                        className="border-b border-[var(--border-subtle)]/60"
                      >
                        <td className="py-1.5 pr-3 font-medium">{s.label}</td>
                        <td className="py-1.5 text-[var(--text-secondary)]">
                          {formatPKR(s.baseTax)} + {s.ratePercent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">
                      Salary Raise / Increment Tax Impact
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      See how much extra income tax takes from a raise.
                    </p>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">
                      Raise %
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={incrementPercent}
                      onFocus={selectZeroOnFocus}
                      onChange={(e) =>
                        setIncrementPercent(
                          Math.max(0, Number(stripLeadingZeros(e.currentTarget)) || 0),
                        )
                      }
                      className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold tabular-nums"
                    />
                  </label>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 tabular-nums">
                  <div>
                    <dt className="text-[var(--text-secondary)]">Gross Raise</dt>
                    <dd className="font-semibold">
                      +{formatPKR(incrementImpact.grossRaiseMonthly)}/mo
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-secondary)]">Extra Tax</dt>
                    <dd className="font-semibold text-red-600 dark:text-red-400">
                      -{formatPKR(incrementImpact.incrementalTaxMonthly)}/mo
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-secondary)]">Net Raise</dt>
                    <dd className="font-semibold text-[var(--accent-link)]">
                      +{formatPKR(incrementImpact.netRaiseMonthly)}/mo
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-secondary)]">Net Kept</dt>
                    <dd className="font-semibold">
                      {incrementImpact.netCapturePercent.toFixed(1)}%
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          id="tax-panel-freelancer"
          role="tabpanel"
          aria-labelledby="tax-tab-freelancer"
          className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]"
        >
          <div className="studio-card space-y-4 rounded-2xl p-5">
            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                Monthly Export Earnings (USD)
              </span>
              <input
                type="number"
                min={0}
                step={100}
                value={monthlyUsd}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setMonthlyUsd(Number(stripLeadingZeros(e.currentTarget)) || 0)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm font-semibold"
              />
            </label>

            <label className="block text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                USD → PKR Exchange Rate
              </span>
              <input
                type="number"
                min={1}
                step={1}
                value={usdRate}
                onFocus={selectZeroOnFocus}
                onChange={(e) => setUsdRate(Number(stripLeadingZeros(e.currentTarget)) || 278)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm font-semibold"
              />
            </label>
          </div>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 tabular-nums">
              <div className="rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5">
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-soft-text)]">
                  PSEB Registered (0.25%)
                </span>
                <div className="mt-3 text-2xl font-bold text-[var(--accent-link)]">
                  {formatPKR(freelancer.psebMonthlyTaxPkr)} / mo
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Take-home: {formatPKR(freelancer.psebMonthlyNetPkr)} / mo
                </p>
                <p className="mt-3 text-xs font-medium text-[var(--text-primary)]">
                  Annual savings vs non-PSEB:{" "}
                  {formatPKR(freelancer.annualSavingsWithPsebPkr)}
                </p>
              </div>

              <div className="studio-card rounded-2xl p-5">
                <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                  Standard Export Remittance (1%)
                </span>
                <div className="mt-3 text-2xl font-bold text-[var(--text-primary)]">
                  {formatPKR(freelancer.standardMonthlyTaxPkr)} / mo
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Take-home: {formatPKR(freelancer.standardMonthlyNetPkr)} / mo
                </p>
                <p className="mt-3 text-xs text-[var(--text-secondary)]">
                  Monthly gross: {formatPKR(freelancer.monthlyGrossPkr)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-[var(--text-secondary)]">
                Estimate only, not tax advice. Verify final withholding with
                your bank PRC &amp; FBR IRIS.
              </p>
              <div className="flex flex-wrap gap-2">
                <CopySummaryButton text={freelancerSummaryText} />
                <WhatsAppShareButton message={freelancerSummaryText} label="Share" />
              </div>
            </div>
          </div>
        </div>
      )}
      <p className="text-xs text-[var(--text-secondary)]">
        Reference table: <strong>{yearConfig.fiscalYear}</strong> (
        {yearConfig.effectiveFrom} to {yearConfig.effectiveTo}) · Last verified:{" "}
        <time dateTime={yearConfig.lastVerified}>{yearConfig.lastVerified}</time> · Source:{" "}
        <a
          href={yearConfig.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[var(--accent-link)] underline"
        >
          {yearConfig.sourceLabel}
        </a>
      </p>

      <TaxHelpCta
        taxYear={yearConfig.fiscalYear}
        salaryBand={
          mode === "salaried"
            ? monthlySalary <= 100_000
              ? "Up to PKR 100k/mo"
              : monthlySalary <= 300_000
                ? "PKR 100k–300k/mo"
                : monthlySalary <= 700_000
                  ? "PKR 300k–700k/mo"
                  : "Above PKR 700k/mo"
            : `Freelancer / IT Export`
        }
      />
    </div>
  );
}

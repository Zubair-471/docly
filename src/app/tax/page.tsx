import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, ShieldCheck } from "lucide-react";
import { absoluteUrl, BRAND } from "@/lib/brand";
import {
  calculateSalariedTax,
  DEFAULT_TAX_YEAR,
  getTaxYearConfig,
} from "@/lib/calculators/pk-tax";
import { GUIDES_REGISTRY } from "@/lib/guides";
import { formatPkr, SALARY_PAGES } from "@/lib/salary-pages";

const activeTax = getTaxYearConfig(DEFAULT_TAX_YEAR);

export const metadata: Metadata = {
  title: `Pakistan Salary Tax Breakdown (${activeTax.fiscalYear})`,
  description: `Monthly and annual FBR income tax breakdown tables for salaries from PKR 50,000 to PKR 1,000,000 for ${activeTax.fiscalYear}.`,
  alternates: { canonical: absoluteUrl("/tax") },
  openGraph: {
    title: `Pakistan Salary Tax Breakdown (${activeTax.fiscalYear}) | ${BRAND.name}`,
    description: `Compare monthly tax deductions, effective rates, and take-home pay across popular salary bands in Pakistan for ${activeTax.fiscalYear}.`,
    url: absoluteUrl("/tax"),
    type: "website",
  },
};

export default function TaxIndexPage() {
  const taxGuides = GUIDES_REGISTRY.filter((g) => g.primaryToolId === "tax-calculator");
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Salary Tax Breakdown", item: absoluteUrl("/tax") },
    ],
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--text-secondary)]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[var(--accent-link)]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-[var(--text-primary)]">
            Salary Tax Breakdown
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--accent-link)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {activeTax.fiscalYear} · Last verified against Finance Act / FBR: {activeTax.lastVerified}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Pakistan Salary Tax Breakdown ({activeTax.fiscalYear})
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Quick monthly and annual FBR income tax tables computed from{" "}
          {activeTax.sourceLabel}. Click any salary band for a full slab
          breakdown, worked example, and prior-year comparison.
        </p>
      </header>

      <section className="mt-8 overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              <th className="px-4 py-3 font-semibold">Monthly Gross</th>
              <th className="px-4 py-3 font-semibold">Annual Gross</th>
              <th className="px-4 py-3 font-semibold">Monthly Tax</th>
              <th className="px-4 py-3 font-semibold">Take-Home / Mo</th>
              <th className="px-4 py-3 font-semibold">Effective Rate</th>
              <th className="px-4 py-3 font-semibold text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {SALARY_PAGES.map((entry) => {
              const res = calculateSalariedTax(entry.monthlyPkr, DEFAULT_TAX_YEAR);
              return (
                <tr key={entry.slug} className="hover:bg-[var(--bg-elevated)]/40">
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    {formatPkr(entry.monthlyPkr)}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {formatPkr(res.annualGross)}
                  </td>
                  <td className="px-4 py-3 font-medium text-rose-600 dark:text-rose-400">
                    {formatPkr(res.monthlyTax)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatPkr(res.monthlyNet)}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {res.effectiveRatePercent.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/tax/${entry.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-link)] hover:underline"
                    >
                      View breakdown
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/tools/tax-calculator"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)]"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Calculator className="h-4 w-4 text-[var(--accent-link)]" aria-hidden="true" />
            Custom Salary &amp; Freelancer Tax Calculator
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Enter any custom monthly salary, compare FY 2025–26 vs {activeTax.fiscalYear}, or calculate 0.25% PSEB export tax.
          </p>
        </Link>

        {taxGuides[0] && (
          <Link
            href={`/guides/${taxGuides[0].slug}`}
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)]"
          >
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              {taxGuides[0].headline}
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              {taxGuides[0].description}
            </p>
          </Link>
        )}
      </div>

      <p className="mt-6 text-xs text-[var(--text-secondary)]">
        Note: Calculations are estimates based on standard salaried slab tables
        and do not constitute formal tax or legal advice.
      </p>
    </main>
  );
}

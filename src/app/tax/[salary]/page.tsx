import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calculator, ShieldCheck } from "lucide-react";
import { absoluteUrl, BRAND } from "@/lib/brand";
import {
  calculateSalariedTax,
  DEFAULT_TAX_YEAR,
  getTaxYearConfig,
} from "@/lib/calculators/pk-tax";
import { GUIDES_REGISTRY } from "@/lib/guides";
import { formatPkr, getSalaryPage, SALARY_PAGES } from "@/lib/salary-pages";

export function generateStaticParams() {
  return SALARY_PAGES.map((entry) => ({ salary: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ salary: string }>;
}): Promise<Metadata> {
  const { salary } = await params;
  const entry = getSalaryPage(salary);
  if (!entry) return {};
  const activeTax = getTaxYearConfig(DEFAULT_TAX_YEAR);
  const result = calculateSalariedTax(entry.monthlyPkr, DEFAULT_TAX_YEAR);

  return {
    title: `Tax on Rs ${entry.label} Monthly Salary in Pakistan (${activeTax.fiscalYear})`,
    description: `Monthly tax on ${formatPkr(entry.monthlyPkr)} salary is ${formatPkr(result.monthlyTax)} (${result.effectiveRatePercent.toFixed(1)}% effective). Take-home pay: ${formatPkr(result.monthlyNet)}/month.`,
    robots: entry.noindex ? { index: false, follow: true } : { index: true, follow: true },
    alternates: { canonical: absoluteUrl(`/tax/${entry.slug}`) },
    openGraph: {
      title: `Tax on Rs ${entry.label} Monthly Salary (${activeTax.fiscalYear}) | ${BRAND.name}`,
      description: `Take-home pay ${formatPkr(result.monthlyNet)}/month after ${formatPkr(result.monthlyTax)} FBR income tax.`,
      url: absoluteUrl(`/tax/${entry.slug}`),
      type: "article",
    },
  };
}

export default async function SalaryTaxDetailPage({
  params,
}: {
  params: Promise<{ salary: string }>;
}) {
  const { salary } = await params;
  const entry = getSalaryPage(salary);
  if (!entry) notFound();

  const activeTax = getTaxYearConfig(DEFAULT_TAX_YEAR);
  const priorTax = getTaxYearConfig("2025-26");
  const current = calculateSalariedTax(entry.monthlyPkr, DEFAULT_TAX_YEAR);
  const prior = calculateSalariedTax(entry.monthlyPkr, "2025-26");
  const taxDiffMonthly = current.monthlyTax - prior.monthlyTax;

  const matchedSlab =
    activeTax.salariedSlabs.find(
      (s) => current.annualGross > s.minExclusive && current.annualGross <= s.maxInclusive,
    ) ?? activeTax.salariedSlabs[0]!;
  const excessOverFloor = Math.max(0, current.annualGross - matchedSlab.minExclusive);

  const idx = SALARY_PAGES.findIndex((p) => p.slug === entry.slug);
  const prevPage = idx > 0 ? SALARY_PAGES[idx - 1] : null;
  const nextPage = idx < SALARY_PAGES.length - 1 ? SALARY_PAGES[idx + 1] : null;
  const taxGuides = GUIDES_REGISTRY.filter((g) => g.primaryToolId === "tax-calculator");

  const faqs = [
    {
      question: `How much tax is deducted on a ${formatPkr(entry.monthlyPkr)} monthly salary in ${activeTax.fiscalYear}?`,
      answer: `Under ${activeTax.fiscalYear} salaried slabs, monthly income tax is ${formatPkr(current.monthlyTax)} (${formatPkr(current.annualTax)}/year), leaving a net take-home salary of ${formatPkr(current.monthlyNet)} per month.`,
    },
    {
      question: `What is the effective tax rate on ${formatPkr(entry.monthlyPkr)} per month?`,
      answer: `Your effective tax rate is ${current.effectiveRatePercent.toFixed(1)}% of gross income, because the first PKR 600,000 annually is taxed at 0%.`,
    },
    {
      question: `How does ${activeTax.fiscalYear} compare with FY 2025–26 for this salary?`,
      answer:
        taxDiffMonthly === 0
          ? `Monthly tax is unchanged at ${formatPkr(current.monthlyTax)} compared with FY 2025–26.`
          : `Monthly tax is ${formatPkr(Math.abs(taxDiffMonthly))} ${taxDiffMonthly < 0 ? "lower" : "higher"} than FY 2025–26 (${formatPkr(prior.monthlyTax)}/month).`,
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Salary Tax Breakdown", item: absoluteUrl("/tax") },
        {
          "@type": "ListItem",
          position: 3,
          name: `PKR ${entry.label}`,
          item: absoluteUrl(`/tax/${entry.slug}`),
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--text-secondary)]">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[var(--accent-link)]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/tax" className="hover:text-[var(--accent-link)]">
              Salary Tax Breakdown
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-[var(--text-primary)]">
            Rs {entry.label}
          </li>
        </ol>
      </nav>

      <header className="space-y-3">
        <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--accent-link)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {activeTax.fiscalYear} · Last verified against Finance Act / FBR: {activeTax.lastVerified}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Tax on Rs {entry.label} Monthly Salary in Pakistan
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Annual taxable income of <strong>{formatPkr(current.annualGross)}</strong>{" "}
          under {activeTax.sourceLabel}.
        </p>
      </header>

      {/* Summary cards */}
      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Monthly Tax</div>
          <div className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">
            {formatPkr(current.monthlyTax)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Monthly Take-Home</div>
          <div className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatPkr(current.monthlyNet)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Annual Tax</div>
          <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            {formatPkr(current.annualTax)}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Effective Rate</div>
          <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            {current.effectiveRatePercent.toFixed(1)}%
          </div>
        </div>
      </section>

      {/* Worked Example */}
      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Worked Slab Calculation ({activeTax.fiscalYear})
        </h2>
        <ol className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
          <li>
            1. Annual gross salary: {formatPkr(entry.monthlyPkr)} × 12 ={" "}
            <strong className="text-[var(--text-primary)]">{formatPkr(current.annualGross)}</strong>
          </li>
          <li>
            2. Matched FBR slab:{" "}
            <strong className="text-[var(--text-primary)]">{current.matchedSlabLabel}</strong>
          </li>
          <li>
            3. Fixed base tax for prior slabs:{" "}
            <strong className="text-[var(--text-primary)]">{formatPkr(matchedSlab.baseTax)}</strong>
          </li>
          <li>
            4. Marginal tax: {matchedSlab.ratePercent}% × {formatPkr(excessOverFloor)} ={" "}
            <strong className="text-[var(--text-primary)]">
              {formatPkr((excessOverFloor * matchedSlab.ratePercent) / 100)}
            </strong>
          </li>
          <li>
            5. Total annual tax: <strong className="text-[var(--text-primary)]">{formatPkr(current.annualTax)}</strong>{" "}
            ÷ 12 = <strong className="text-[var(--text-primary)]">{formatPkr(current.monthlyTax)}/month</strong>
          </li>
        </ol>
      </section>

      {/* Year Comparison */}
      <section className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          {activeTax.fiscalYear} vs {priorTax.fiscalYear} Comparison
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-secondary)]">
                <th className="py-2 pr-4">Fiscal Year</th>
                <th className="py-2 pr-4">Monthly Tax</th>
                <th className="py-2 pr-4">Annual Tax</th>
                <th className="py-2 pr-4">Take-Home / Mo</th>
                <th className="py-2">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-[var(--text-primary)]">{activeTax.fiscalYear}</td>
                <td className="py-2.5 pr-4">{formatPkr(current.monthlyTax)}</td>
                <td className="py-2.5 pr-4">{formatPkr(current.annualTax)}</td>
                <td className="py-2.5 pr-4 text-emerald-700 dark:text-emerald-400">{formatPkr(current.monthlyNet)}</td>
                <td className="py-2.5 text-xs text-[var(--text-secondary)]">{activeTax.lastVerified}</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">{priorTax.fiscalYear}</td>
                <td className="py-2.5 pr-4">{formatPkr(prior.monthlyTax)}</td>
                <td className="py-2.5 pr-4">{formatPkr(prior.annualTax)}</td>
                <td className="py-2.5 pr-4">{formatPkr(prior.monthlyNet)}</td>
                <td className="py-2.5 text-xs text-[var(--text-secondary)]">{priorTax.lastVerified}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="mt-8 space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Frequently Asked Questions
        </h2>
        {faqs.map((faq) => (
          <div
            key={faq.question}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {faq.question}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {faq.answer}
            </p>
          </div>
        ))}
      </section>

      {/* Neighbor & Tool Links */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6">
        {prevPage ? (
          <Link
            href={`/tax/${prevPage.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-link)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Rs {prevPage.label} Salary
          </Link>
        ) : (
          <Link href="/tax" className="text-xs font-semibold text-[var(--accent-link)] hover:underline">
            All Salary Tables
          </Link>
        )}

        <Link
          href="/tools/tax-calculator"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          Open Full Tax Calculator
        </Link>

        {nextPage ? (
          <Link
            href={`/tax/${nextPage.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-link)] hover:underline"
          >
            Rs {nextPage.label} Salary
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <Link href="/tax" className="text-xs font-semibold text-[var(--accent-link)] hover:underline">
            All Salary Tables
          </Link>
        )}
      </div>

      {taxGuides.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Related Guides
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {taxGuides.slice(0, 2).map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
              >
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {guide.headline}
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {guide.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-6 text-xs text-[var(--text-secondary)]">
        Estimate only, not tax advice. Exemptions such as qualifying medical
        allowance or pension contributions can reduce taxable income.
      </p>
    </main>
  );
}

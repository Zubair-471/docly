import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { BilingualSummary } from "@/components/tools/BilingualSummary";
import { BRAND } from "@/lib/brand";
import { getGuidesForTool } from "@/lib/guides";
import {
  buildToolJsonLd,
  formatIsoDateLabel,
  SEO_LAST_UPDATED_ISO,
  type BilingualGuideContent,
  type ToolFaqItem,
  type ToolRequirementRow,
} from "@/lib/seo";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export type { ToolFaqItem };

interface ToolPageShellProps {
  toolId: string;
  title: string;
  subtitle: string;
  badge: string;
  children: ReactNode;
  howToUse: readonly string[];
  whyUse: readonly string[];
  requirements: readonly ToolRequirementRow[];
  faqs: readonly ToolFaqItem[];
  bilingual: BilingualGuideContent;
  relatedIds?: readonly string[];
  lastUpdated?: string;
  workflowSteps?: readonly [string, string, string];
  privacyLabel?: string;
}

export function ToolPageShell({
  toolId,
  title,
  subtitle,
  badge,
  children,
  howToUse,
  whyUse,
  requirements,
  faqs,
  bilingual,
  relatedIds,
  lastUpdated,
  workflowSteps,
  privacyLabel,
}: ToolPageShellProps) {
  const currentTool = TOOLS_REGISTRY.find((t) => t.id === toolId);
  const currentCategory = currentTool?.category ?? "photo-pdf";
  const resolvedSteps: readonly [string, string, string] =
    workflowSteps ??
    currentTool?.workflowSteps ?? ["Add file", "Adjust", "Download"];
  const resolvedPrivacyLabel =
    privacyLabel ??
    currentTool?.privacyLabel ??
    "Your files stay on your device";
  const resolvedLastUpdated =
    lastUpdated ?? currentTool?.lastUpdated ?? SEO_LAST_UPDATED_ISO;
  const resolvedLastUpdatedLabel = formatIsoDateLabel(resolvedLastUpdated);
  const matchingGuides = getGuidesForTool(toolId).slice(0, 3);
  const pickedIds = relatedIds?.length
    ? TOOLS_REGISTRY.filter((t) => t.id !== toolId && relatedIds.includes(t.id))
    : [];
  const remaining = TOOLS_REGISTRY.filter(
    (t) => t.id !== toolId && !pickedIds.some((p) => p.id === t.id),
  );
  const sameCategory = remaining.filter((t) => t.category === currentCategory);
  const others = remaining.filter((t) => t.category !== currentCategory);
  const relatedTools = [...pickedIds, ...sameCategory, ...others].slice(0, 4);

  const jsonLd = buildToolJsonLd({
    toolHref: currentTool?.href ?? `/tools/${toolId}`,
    toolName: title,
    shortTitle: currentTool?.shortTitle ?? title,
    description: subtitle,
    category: currentCategory,
    faqs,
    dateModified: resolvedLastUpdated,
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-6 sm:pb-8 lg:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Home
            </Link>
            <span className="text-[var(--text-secondary)]" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs font-medium text-[var(--text-secondary)]">
              {currentTool?.shortTitle ?? title}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent-soft-text)]">
              {badge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
              <ShieldCheck
                className="h-3.5 w-3.5 text-[var(--accent-link)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {resolvedPrivacyLabel}
            </span>
          </div>
        </div>

        <div className="mt-4 grid items-end gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {subtitle}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>
                Last updated:{" "}
                <time dateTime={resolvedLastUpdated}>
                  {resolvedLastUpdatedLabel}
                </time>
              </span>
            </p>
          </div>

          <ol
            aria-label="3-step workflow"
            className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-center lg:col-span-4"
          >
            {resolvedSteps.map((stepLabel, idx) => (
              <li key={stepLabel} className="rounded-lg bg-[var(--bg-surface)] px-2 py-2">
                <div className="font-mono text-[11px] font-bold text-[var(--accent-link)]">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                  {stepLabel}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div>{children}</div>

      {/* Structured SEO Sections: How to use & Why use this tool */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-label="How to use this tool"
          className="studio-panel rounded-2xl p-5 sm:p-6"
        >
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            How to use
          </h2>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {howToUse.map((step, idx) => (
              <li key={step} className="flex items-start gap-3">
                <span className="font-mono mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-soft-text)] tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-label="Why use this tool"
          className="studio-panel rounded-2xl p-5 sm:p-6"
        >
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Why use this tool
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {whyUse.map((reason) => (
              <li key={reason} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-primary)]"
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Requirements and Sizes */}
      <section
        aria-label="Requirements and sizes"
        className="studio-panel mt-6 rounded-2xl p-5 sm:p-6"
      >
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          Requirements and sizes
        </h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {requirements.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 p-3.5"
            >
              <dt className="text-xs font-bold text-[var(--text-primary)]">
                {row.label}
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {row.detail}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Bilingual Roman Urdu & Urdu Helper */}
      <BilingualSummary guide={bilingual} />

      {/* FAQ (5-8 real questions) */}
      <section
        aria-label="Frequently asked questions"
        className="studio-panel mt-6 rounded-2xl p-5 sm:p-6"
      >
        <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
          FAQ
        </h2>
        <div className="mt-4 space-y-2.5">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 p-4 text-sm transition-colors open:border-[var(--accent-primary)] open:bg-[var(--bg-surface)]"
            >
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-2 font-semibold text-[var(--text-primary)]">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-2.5 leading-relaxed text-[var(--text-secondary)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Related Guides */}
      {matchingGuides.length > 0 && (
        <section aria-label="Step-by-step guides" className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
              Step-by-Step Guides
            </h2>
            <Link
              href="/guides"
              prefetch={false}
              className="inline-flex min-h-11 items-center text-xs font-semibold text-[var(--accent-link)] hover:underline"
            >
              Browse all guides →
            </Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matchingGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                prefetch={false}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors duration-150 hover:border-[var(--accent-primary)]"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-link)]">
                    <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {guide.categoryLabel}
                  </span>
                  <h3 className="font-display mt-1.5 text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                    {guide.headline}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {guide.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Related Tools (3-4 Internal Links) */}
      <section aria-label="Related utilities" className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            More {BRAND.name} Tools
          </h2>
          <Link
            href="/"
            prefetch={false}
            className="inline-flex min-h-11 items-center text-xs font-semibold text-[var(--accent-link)] hover:underline"
          >
            View all tools →
          </Link>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relatedTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              prefetch={false}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors duration-150 hover:border-[var(--accent-primary)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                    {tool.shortTitle}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-link)]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {tool.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

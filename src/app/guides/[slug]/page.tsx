import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lightbulb,
  Wrench,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { AffiliateBox } from "@/components/monetization/AffiliateBox";
import { TaxHelpCta } from "@/components/monetization/TaxHelpCta";
import { BRAND } from "@/lib/brand";
import {
  countGuideWords,
  getGuideBySlug,
  getGuideReadingMinutes,
  getRelatedGuides,
  GUIDES_REGISTRY,
} from "@/lib/guides";
import {
  buildGuideJsonLd,
  buildGuideMetadata,
  formatIsoDateLabel,
} from "@/lib/seo";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES_REGISTRY.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return buildGuideMetadata(guide);
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const wordCount = countGuideWords(guide);
  const readingMinutes = getGuideReadingMinutes(guide);
  const primaryTool = TOOLS_REGISTRY.find((t) => t.id === guide.primaryToolId);
  const relatedTools = TOOLS_REGISTRY.filter(
    (t) =>
      t.id === guide.primaryToolId || guide.relatedToolIds.includes(t.id),
  );
  const relatedGuides = getRelatedGuides(guide);
  const jsonLd = buildGuideJsonLd(guide, wordCount);
  const midSectionIndex = Math.max(1, Math.floor(guide.sections.length / 2));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-9">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Header & Breadcrumb */}
      <div className="studio-panel studio-blueprint rounded-3xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 font-semibold text-[var(--text-primary)] shadow-xs transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Home
            </Link>
            <span className="text-[var(--text-secondary)]" aria-hidden="true">
              /
            </span>
            <Link
              href="/guides"
              prefetch={false}
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
            >
              Guides
            </Link>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-soft-text)]">
              {guide.categoryLabel}
            </span>
            <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {readingMinutes} min read · {wordCount} words
            </span>
          </div>
        </div>

        <h1 className="font-display mt-5 max-w-4xl text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          {guide.headline}
        </h1>

        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
          {guide.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span>
            By <strong className="text-[var(--text-primary)]">{BRAND.authorName}</strong>{" "}
            ({BRAND.authorLocation})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Last updated:{" "}
            <time dateTime={guide.updatedAt}>
              {formatIsoDateLabel(guide.updatedAt)}
            </time>
          </span>
        </div>
      </div>

      {/* Primary Matching Tool Banner */}
      {primaryTool && (
        <aside
          aria-label="Matching interactive tool"
          className="studio-card mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border-l-4 border-l-[var(--accent-primary)] p-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-link)]">
              Matching {BRAND.name} Tool · Runs Locally
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {primaryTool.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {primaryTool.description}
            </p>
          </div>
          <Link
            href={primaryTool.href}
            prefetch={false}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[var(--accent-primary-hover)]"
          >
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <span>Open {primaryTool.shortTitle}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      )}

      {/* Main Article + Quick Sidebar */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <article className="min-w-0 space-y-6 lg:col-span-8">
          {/* Quick Takeaways */}
          <section
            aria-label="Quick takeaways"
            className="studio-panel rounded-2xl bg-[var(--bg-elevated)]/65 p-5 sm:p-6"
          >
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <CheckCircle2
                className="h-4 w-4 text-[var(--accent-link)]"
                aria-hidden="true"
              />
              Key Takeaways
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {guide.quickTakeaways.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Intro Paragraphs */}
          <div className="studio-panel space-y-4 rounded-2xl p-5 sm:p-7">
            {guide.intro.map((para) => (
              <p
                key={para}
                className="text-base leading-relaxed text-[var(--text-primary)]"
              >
                {para}
              </p>
            ))}
          </div>

          <AdSlot
            slotId={`guide-${guide.slug}-top`}
            format="horizontal"
          />

          {/* Article Sections */}
          {guide.sections.map((section, index) => (
            <div key={section.id} className="space-y-6">
              <section
                id={section.id}
                className="studio-panel scroll-mt-24 rounded-2xl p-5 sm:p-7"
              >
                <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {section.heading}
                </h2>

                <div className="mt-3 space-y-4">
                  {section.paragraphs.map((para) => (
                    <p
                      key={para}
                      className="text-base leading-relaxed text-[var(--text-secondary)]"
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 text-sm leading-relaxed text-[var(--text-primary)]">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--accent-primary)]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.tip && (
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--accent-warm)]/50 bg-[var(--accent-warm-soft)] p-4 text-sm leading-relaxed text-[var(--accent-warm-text)]">
                    <Lightbulb
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <p>
                      <strong>Pro Tip:</strong> {section.tip}
                    </p>
                  </div>
                )}
              </section>

              {index === midSectionIndex - 1 && primaryTool && (
                <div className="studio-card flex flex-col justify-between gap-3 rounded-2xl bg-[var(--accent-soft)]/50 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-link)]">
                      Try It Free Right Now
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                      Finish this step in seconds with {primaryTool.shortTitle}
                    </p>
                  </div>
                  <Link
                    href={primaryTool.href}
                    prefetch={false}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <span>Launch Tool</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          ))}

          {/* Bilingual Roman Urdu & Urdu Quick Summary */}
          <section
            aria-label="Roman Urdu and Urdu summary"
            className="studio-panel rounded-2xl p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {guide.urduTip.heading}
              </h2>
              <span className="font-mono rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
                Roman Urdu + اردو
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {guide.urduTip.romanUrdu}
            </p>
            <p
              dir="rtl"
              lang="ur"
              className="font-urdu mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3.5 text-sm text-[var(--text-primary)]"
            >
              {guide.urduTip.urdu}
            </p>
          </section>

          <AffiliateBox guideSlug={guide.slug} />

          {guide.primaryToolId === "tax-calculator" && <TaxHelpCta />}

          <AdSlot
            slotId={`guide-${guide.slug}-pre-faq`}
            format="horizontal"
          />

          {/* Guide FAQs */}
          <section
            aria-label="Frequently asked questions"
            className="studio-panel rounded-2xl p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-2.5">
              {guide.faqs.map((faq) => (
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
        </article>

        {/* Sidebar: Contents + Related Tools */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <nav
              aria-label="Table of contents"
              className="studio-card rounded-2xl p-5"
            >
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                In This Guide
              </h2>
              <ol className="mt-3 space-y-2 text-sm">
                {guide.sections.map((section, idx) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex items-start gap-2 rounded-lg py-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-link)]"
                    >
                      <span className="font-mono text-xs font-bold text-[var(--accent-link)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{section.heading}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="studio-card rounded-2xl p-5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                Tools Used in This Guide
              </h2>
              <div className="mt-3 space-y-2.5">
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    prefetch={false}
                    className="group flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-3.5 py-2.5 transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                        {tool.shortTitle}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {tool.badge}
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--accent-link)]"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Guides */}
      <section aria-label="Related guides" className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            More {BRAND.name} Guides
          </h2>
          <Link
            href="/guides"
            prefetch={false}
            className="inline-flex min-h-11 items-center text-xs font-semibold text-[var(--accent-link)] hover:underline"
          >
            View all 15 guides →
          </Link>
        </div>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {relatedGuides.map((rel) => (
            <Link
              key={rel.slug}
              href={`/guides/${rel.slug}`}
              prefetch={false}
              className="studio-panel group flex flex-col justify-between rounded-2xl p-5 hover:-translate-y-0.5"
            >
              <div>
                <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-soft-text)]">
                  {rel.categoryLabel}
                </span>
                <h3 className="font-display mt-2.5 text-base font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                  {rel.headline}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {rel.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-link)]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Read guide →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

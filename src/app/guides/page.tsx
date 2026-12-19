import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, ShieldCheck } from "lucide-react";
import {
  GuideDirectory,
  type GuideCardSummary,
} from "@/components/guides/GuideDirectory";
import { WhatsAppChannelCta } from "@/components/monetization/WhatsAppChannelCta";
import { BRAND } from "@/lib/brand";
import {
  countGuideWords,
  getGuideReadingMinutes,
  GUIDES_REGISTRY,
} from "@/lib/guides";
import { buildGuidesIndexJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/guides",
  title: "Document, Photo & Tax Guides",
  description:
    "15 step-by-step guides on FPSC/NTS photo sizes, 20 KB compression, CNIC A4 printing, HEC PDFs, FBR tax slabs, electricity bills, and Zakat.",
});

export default function GuidesIndexPage() {
  const summaries: GuideCardSummary[] = GUIDES_REGISTRY.map((guide) => ({
    slug: guide.slug,
    headline: guide.headline,
    description: guide.description,
    category: guide.category,
    categoryLabel: guide.categoryLabel,
    primaryToolId: guide.primaryToolId,
    readingMinutes: getGuideReadingMinutes(guide),
    wordCount: countGuideWords(guide),
    keywords: guide.keywords,
  }));

  const jsonLd = buildGuidesIndexJsonLd(GUIDES_REGISTRY);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-9">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="studio-panel studio-blueprint rounded-3xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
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
            <span className="font-mono text-xs font-medium text-[var(--text-secondary)]">
              Guides
            </span>
          </nav>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-soft-text)]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {GUIDES_REGISTRY.length} In-Depth Tutorials
          </span>
        </div>

        <h1 className="font-display mt-5 max-w-3xl text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Practical Document, Photo &amp; Pakistan Finance Guides
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
          Clear step-by-step instructions paired directly with {BRAND.name}&apos;s
          free browser-local tools—from FPSC 20 KB photo rules and HEC PDF limits
          to FBR salary slabs and electricity unit math.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <ShieldCheck
              className="h-4 w-4 text-[var(--accent-link)]"
              aria-hidden="true"
            />
            Every tool linked inside these guides runs 100% locally in your browser.
          </span>
          <p
            dir="rtl"
            lang="ur"
            className="font-urdu text-sm text-[var(--accent-link)]"
          >
            آسان رہنمائی اور فوری ٹولز — سب ایک جگہ
          </p>
        </div>
      </section>

      <GuideDirectory guides={summaries} />

      <div className="mt-8">
        <WhatsAppChannelCta />
      </div>
    </div>
  );
}

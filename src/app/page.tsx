import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, UserCheck } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { TaskChooser } from "@/components/hub/TaskChooser";
import { ToolDirectory } from "@/components/hub/ToolDirectory";
import { BRAND, withBasePath } from "@/lib/brand";
import { GUIDES_REGISTRY } from "@/lib/guides";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/",
  description: BRAND.description,
});

const QUICK_ACCESS_LINKS = [
  { href: "/tools/image-compressor", label: "Compress to 20 KB" },
  { href: "/tools/cnic-print", label: "CNIC A4 Print" },
  { href: "/tools/passport-photo", label: "Passport Photo" },
  { href: "/tools/pdf-compressor", label: "Shrink PDF < 1 MB" },
  { href: "/tools/document-converter", label: "PDF to Word" },
  { href: "/tools/tax-calculator", label: "FBR Tax Calculator" },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Pick a tool & add your photo, PDF, or numbers",
    body: "Open any utility on your phone or laptop. Files stay inside your browser tab with zero server uploads.",
  },
  {
    step: "02",
    title: "Adjust preset size, crop, or slabs right away",
    body: "Select NADRA, FPSC, US Visa, CR80 CNIC, target KB, or Pakistan tax/electricity options with live previews.",
  },
  {
    step: "03",
    title: "Download or print straight from your device",
    body: "Save print-ready 300 DPI A4 sheets, exact-KB photos, edited PDFs, or formatted summaries immediately.",
  },
] as const;

export default function HomePage() {
  const featuredGuides = [
    GUIDES_REGISTRY.find(
      (g) => g.slug === "fpsc-ppsc-nts-photo-signature-size-guide",
    ),
    GUIDES_REGISTRY.find((g) => g.slug === "hec-degree-attestation-pdf-under-1mb"),
    GUIDES_REGISTRY.find(
      (g) => g.slug === "pakistan-fbr-salary-tax-slabs-fy-2025-26-explained",
    ),
  ].filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-9">
      {/* Featured Editorial Hero + 4-Choice Task Selector */}
      <section className="studio-card rounded-2xl p-5 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--accent-primary)]"
            />
            <span>{BRAND.motto}</span>
          </div>
          <p
            dir="rtl"
            lang="ur"
            className="font-urdu text-sm text-[var(--accent-link)]"
          >
            آپ کی فائلز آپ کے پاس ہی رہتی ہیں
          </p>
        </div>

        <h1 className="font-display mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.08]">
          Free PDF, Photo &amp;{" "}
          <span className="text-[var(--accent-link)]">Pakistan Tax Tools</span>
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
          {BRAND.heroSubline}
        </p>

        <TaskChooser />
      </section>

      {/* Horizontal Scroll Quick-Access Row */}
      <section aria-label="Popular quick links" className="mt-6">
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          <span className="font-mono shrink-0 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Popular:
          </span>
        {QUICK_ACCESS_LINKS.map((tag) => (
          <Link
            key={tag.href}
            href={tag.href}
            prefetch={false}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
          >
            <span>{tag.label}</span>
          </Link>
        ))}
        </div>
      </section>

      <AdSlot slotId="home-top-banner" format="horizontal" className="mt-5" />

      {/* Single Main Tool Grid */}
      <ToolDirectory />

      {/* Featured Split Showcase: Real Before/After Tool Outputs */}
      <section aria-label="Real tool output samples" className="mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Real outputs built right in the browser
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Sample sheets generated directly by {BRAND.name}&apos;s CNIC Print
              and Passport Photo engines—not mockups.
            </p>
          </div>
          <Link
            href="/tools/cnic-print"
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
          >
            <span>Try CNIC &amp; Passport tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="studio-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                CNIC Front &amp; Back → 300 DPI A4 Sheet
              </h3>
              <span className="rounded-lg bg-[var(--accent-warm-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-warm-text)]">
                85.6 × 54 mm
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 items-center gap-3">
              <figure className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- static sample image */}
                <img
                  src={withBasePath("/samples/cnic-front-raw.webp")}
                  width={428}
                  height={270}
                  alt="Sample raw front ID card input before formatting"
                  className="mx-auto max-h-48 w-auto rounded-lg object-contain"
                />
                <figcaption className="mt-2 text-center text-xs font-medium text-[var(--text-secondary)]">
                  Before: separate phone scan
                </figcaption>
              </figure>
              <figure className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- static sample output from CnicPrintTool */}
                <img
                  src={withBasePath("/samples/cnic-a4-sheet.webp")}
                  width={372}
                  height={526}
                  alt="Sample printable A4 CNIC front and back sheet generated by Docly"
                  className="mx-auto max-h-48 w-auto rounded-lg border border-[var(--border-subtle)] bg-white object-contain"
                />
                <figcaption className="mt-2 text-center text-xs font-medium text-[var(--text-secondary)]">
                  After: A4 cut-guided sheet
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="studio-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Portrait Photo → 6-Photo A4 Print Grid
              </h3>
              <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-soft-text)]">
                300 DPI A4
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 items-center gap-3">
              <figure className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- static sample portrait input */}
                <img
                  src={withBasePath("/samples/passport-raw.webp")}
                  width={300}
                  height={375}
                  alt="Sample portrait input photo before passport cropping"
                  className="mx-auto max-h-48 w-auto rounded-lg object-contain"
                />
                <figcaption className="mt-2 text-center text-xs font-medium text-[var(--text-secondary)]">
                  Before: single portrait
                </figcaption>
              </figure>
              <figure className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- static 6-photo A4 sheet generated by PassportPhotoTool */}
                <img
                  src={withBasePath("/samples/passport-a4-grid.webp")}
                  width={372}
                  height={526}
                  alt="Sample 6-photo 300 DPI printable A4 passport sheet generated by Docly"
                  className="mx-auto max-h-48 w-auto rounded-lg border border-[var(--border-subtle)] bg-white object-contain"
                />
                <figcaption className="mt-2 text-center text-xs font-medium text-[var(--text-secondary)]">
                  After: 6-photo A4 shop sheet
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Numbered List: How It Works */}
      <section aria-label={`How ${BRAND.name} works`} className="mt-12">
        <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
          How it works
        </h2>
        <ol className="mt-4 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
          {HOW_IT_WORKS_STEPS.map(({ step, title, body }) => (
            <li
              key={step}
              className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:gap-6"
            >
              <span className="font-mono inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent-soft-text)]">
                {step}
              </span>
              <div>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {title}
                </h3>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Featured Guides Strip */}
      <section aria-label="Step-by-step guides" className="mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Step-by-step guides
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Practical tutorials for Pakistani forms, PDF compression, FBR
              taxes, and electricity slabs—linked directly to each tool.
            </p>
          </div>
          <Link
            href="/guides"
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
          >
            <span>Browse all {GUIDES_REGISTRY.length} guides</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {featuredGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              prefetch={false}
              className="studio-card group flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-soft-text)]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {guide.categoryLabel}
                </span>
                <h3 className="font-display mt-3 text-base font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                  {guide.headline}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {guide.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-link)]">
                <span>Read guide</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Privacy Explanation + Maker Block */}
      <section
        aria-label="Privacy and builder note"
        className="mt-10 grid gap-5 lg:grid-cols-12"
      >
        <div className="studio-card rounded-2xl p-6 lg:col-span-8">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--status-success-bg)] text-[var(--status-success)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Is it really private?
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Yes. Most online converters upload your CNIC scans, passport
                photos, PDFs, or salary details to a remote server before
                processing them. {BRAND.name} runs all cropping, PDF editing,
                compression, and tax calculations locally inside your browser
                tab. Nothing is sent over the network, no login is required, and
                temporary memory is cleared when you close the tab.
              </p>
              <p
                dir="rtl"
                lang="ur"
                className="font-urdu text-sm text-[var(--accent-link)]"
              >
                انٹرنیٹ بند کر کے بھی ٹولز چلائیں — کوئی فائل اپلوڈ نہیں ہوتی
              </p>
            </div>
          </div>
        </div>

        <aside className="studio-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-4">
          <div className="space-y-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-warm-soft)] text-[var(--accent-warm-text)]">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Built by {BRAND.authorName}, a {BRAND.authorLocation}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Made for Pakistani students, job applicants, and freelancers tired
              of spammy websites just to resize a photo to 20 KB or print a
              clean CNIC copy.
            </p>
          </div>
          <Link
            href="/about"
            prefetch={false}
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
          >
            <span>About {BRAND.name}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      </section>
    </div>
  );
}

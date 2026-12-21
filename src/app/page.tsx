import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ShieldCheck, UserCheck } from "lucide-react";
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
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Asymmetric Editorial Hero + 1-Tap Task Selector */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent-link)]">
              {BRAND.motto} · Browser-local
            </p>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.08]">
              Fix PDFs, ID photos &amp; Pakistan tax math on your phone.
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              {BRAND.heroSubline}
            </p>
          </div>
          <div className="border-s-2 border-[var(--accent-warm)] ps-4 lg:col-span-4">
            <p
              dir="rtl"
              lang="ur"
              className="font-urdu text-base text-[var(--text-primary)]"
            >
              آپ کی فائلز آپ کے پاس ہی رہتی ہیں
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              No login, no server upload. Works offline once loaded.
            </p>
          </div>
        </div>

        <TaskChooser />
      </section>

      {/* Quick-Access Horizontal Strip */}
      <section aria-label="Popular quick links" className="mt-5">
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          <span className="font-mono shrink-0 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Quick:
          </span>
          {QUICK_ACCESS_LINKS.map((tag) => (
            <Link
              key={tag.href}
              href={tag.href}
              prefetch={false}
              className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
            >
              {tag.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Real Before/After Samples — Moved High as Primary Trust Proof */}
      <section aria-label="Real tool output samples" className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Real sheets built in the browser
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Actual 300 DPI A4 print outputs from our CNIC and Passport tools.
            </p>
          </div>
          <Link
            href="/tools/cnic-print"
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
          >
            <span>Open CNIC Print Maker</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                CNIC Front &amp; Back → A4 Sheet
              </h3>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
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
                  className="mx-auto max-h-44 w-auto rounded-lg object-contain"
                />
                <figcaption className="mt-2 text-center text-xs text-[var(--text-secondary)]">
                  Before: phone photo
                </figcaption>
              </figure>
              <figure className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- static sample output from CnicPrintTool */}
                <img
                  src={withBasePath("/samples/cnic-a4-sheet.webp")}
                  width={372}
                  height={526}
                  alt="Sample printable A4 CNIC front and back sheet generated by Docly"
                  className="mx-auto max-h-44 w-auto rounded-lg border border-[var(--border-subtle)] bg-white object-contain"
                />
                <figcaption className="mt-2 text-center text-xs text-[var(--text-secondary)]">
                  After: cut-guided A4
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Portrait → 6-Photo Shop Sheet
              </h3>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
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
                  className="mx-auto max-h-44 w-auto rounded-lg object-contain"
                />
                <figcaption className="mt-2 text-center text-xs text-[var(--text-secondary)]">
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
                  className="mx-auto max-h-44 w-auto rounded-lg border border-[var(--border-subtle)] bg-white object-contain"
                />
                <figcaption className="mt-2 text-center text-xs text-[var(--text-secondary)]">
                  After: 6-photo A4 grid
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Categorized Scannable Tool Directory */}
      <ToolDirectory />

      {/* Featured Guides Strip */}
      <section aria-label="Step-by-step guides" className="mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Step-by-step guides
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Short tutorials for Pakistani forms, HEC PDFs, and FBR tax slabs.
            </p>
          </div>
          <Link
            href="/guides"
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
          >
            <span>Browse all {GUIDES_REGISTRY.length} guides</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {featuredGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              prefetch={false}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors duration-150 hover:border-[var(--accent-primary)]"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent-link)]">
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {guide.categoryLabel}
                </span>
                <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                  {guide.headline}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {guide.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-link)]">
                <span>Read guide</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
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
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-8">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--status-success-bg)] text-[var(--status-success)]">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Your files never leave your device
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {BRAND.name} runs all cropping, PDF compression, and tax math
                inside your browser tab. Nothing is uploaded, no account is
                needed, and memory clears when you close the tab.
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

        <aside className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-4">
          <div className="space-y-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-warm-soft)] text-[var(--accent-warm-text)]">
              <UserCheck className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Built by {BRAND.authorName}, {BRAND.authorLocation}
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              A quiet, honest toolkit for Pakistani students, applicants, and
              freelancers.
            </p>
          </div>
          <Link
            href="/about"
            prefetch={false}
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--accent-link)] hover:underline"
          >
            <span>About {BRAND.name}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </aside>
      </section>
    </div>
  );
}

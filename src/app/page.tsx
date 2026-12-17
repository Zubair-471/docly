import Link from "next/link";
import { BRAND } from "@/lib/brand";
import {
  CheckCircle2,
  Download,
  Lock,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolDirectory } from "@/components/hub/ToolDirectory";

const QUICK_ACCESS_LINKS = [
  { href: "/tools/image-compressor", label: "Compress to 20 KB" },
  { href: "/tools/cnic-print", label: "CNIC A4 Print" },
  { href: "/tools/document-converter", label: "PDF to Word" },
  { href: "/tools/tax-calculator", label: "FBR Tax Calculator" },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Pick a tool & add your file",
    body: "Open the PDF, photo, CNIC print, or calculator tool you need. Files stay in your browser tab without uploading.",
    Icon: Upload,
  },
  {
    step: "02",
    title: "Edit or format on your device",
    body: "Everything runs locally using your phone or computer browser—no sign-up, waiting queues, or watermarks added.",
    Icon: CheckCircle2,
  },
  {
    step: "03",
    title: "Download & use immediately",
    body: "Save print-ready A4 sheets, exact-KB photos, edited PDFs, or tax summaries straight to your device.",
    Icon: Download,
  },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Clean Hero + Short Quick-Access Row */}
      <section className="studio-panel studio-blueprint relative overflow-hidden rounded-3xl p-6 sm:p-9 lg:p-11">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] shadow-xs">
            <ShieldCheck
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Your files never leave your phone or computer</span>
          </div>

          <h1 className="font-display mt-5 text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.1rem] lg:leading-[1.08]">
            Free PDF, Photo &amp;{" "}
            <span className="text-[var(--accent-primary)]">
              Pakistan Tax Tools
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Edit PDFs, convert PDF to Word or JPG, resize job-form photos to
            exact KB limits, format 300 DPI CNIC print sheets, and estimate FBR
            salary tax and electricity bills—fast, free, and 100% inside your
            browser.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
              Popular:
            </span>
            {QUICK_ACCESS_LINKS.map((tag) => (
              <Link
                key={tag.href}
                href={tag.href}
                className="inline-flex min-h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                {tag.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <AdSlot slotId="home-top-banner" format="horizontal" className="mt-6" />

      {/* Single Main Tool Grid */}
      <ToolDirectory />

      {/* How It Works (3 Steps) */}
      <section aria-label={`How ${BRAND.name} works`} className="mt-12">
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
            How it works
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
            Finish forms, applications, and calculations in three quick steps.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map(({ step, title, body, Icon }) => (
            <div key={step} className="studio-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-[var(--text-secondary)]">
                  STEP {step}
                </span>
              </div>
              <h3 className="font-display mt-4 text-sm font-bold text-[var(--text-primary)]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Strip */}
      <section aria-label="Key benefits" className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="studio-panel rounded-2xl p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cat-pdf-soft)] text-[var(--cat-pdf)]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
            Your Files Stay Private
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Every PDF, Word file, and photo is checked and processed directly on
            your device—blocking unsafe uploads before they open.
          </p>
        </div>

        <div className="studio-panel rounded-2xl p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cat-photo-soft)] text-[var(--cat-photo)]">
            <Printer className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
            Exact Pakistani Portal Sizes
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Ready-made presets for NADRA, FPSC, PPSC, NTS, HEC, US Visa,
            Schengen, real-size CNIC printouts, and crisp 300 DPI A4 sheets.
          </p>
        </div>

        <div className="studio-panel rounded-2xl p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cat-finance-soft)] text-[var(--cat-finance)]">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
            Clear Pakistan Tax &amp; Bill Math
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            See every tax slab, electricity unit tier, raise impact, and
            customizable fuel/USD rates clearly—plus one-click summary copy.
          </p>
        </div>
      </section>

      {/* Visible Privacy Explanation */}
      <section
        aria-label="Privacy explanation"
        className="studio-panel mt-8 rounded-2xl p-6 sm:p-7"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
              Is it really private?
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Yes. Most online converters send your CNIC copies, passport
              photos, bank PDFs, or resumes to an external server before
              converting them. {BRAND.name} works differently: your browser
              downloads the tool once and performs all cropping, PDF editing,
              compression, and calculations directly on your own phone or
              computer. Nothing is sent over the internet, no account is
              required, and temporary browser memory is cleared automatically
              when you close or refresh the tab.
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Want to verify? You can load a page, turn off Wi-Fi/mobile data,
              and still convert, compress, or print your documents locally.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

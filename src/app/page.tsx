import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Camera,
  CreditCard,
  FilePenLine,
  Lock,
  Printer,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolDirectory } from "@/components/hub/ToolDirectory";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

const HERO_DECK = [
  {
    href: "/tools/document-converter",
    title: "PDF ↔ Word & JPG",
    flow: "DOCX → PDF · PDF → DOCX",
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
    Icon: RefreshCw,
  },
  {
    href: "/tools/pdf-editor",
    title: "Edit, Sign & Redact",
    flow: "Text · Sign · Rotate",
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
    Icon: FilePenLine,
  },
  {
    href: "/tools/cnic-print",
    title: "CNIC A4 Print Sheet",
    flow: "85.6 × 54 mm · 300 DPI",
    accentVar: "var(--cat-photo)",
    softVar: "var(--cat-photo-soft)",
    Icon: CreditCard,
  },
  {
    href: "/tools/tax-calculator",
    title: "Tax, Bills & Zakat",
    flow: "FBR · LESCO/KE · EMI",
    accentVar: "var(--cat-finance)",
    softVar: "var(--cat-finance-soft)",
    Icon: Calculator,
  },
] as const;

const STUDIO_TAGS = [
  { href: "/tools/passport-photo", label: "Passport Photo + A4" },
  { href: "/tools/pdf-compressor", label: "Compress PDF < 1 MB" },
  { href: "/tools/image-compressor", label: "Compress 20–50 KB" },
  { href: "/tools/signature-maker", label: "Signature Cleaner" },
  { href: "/tools/watermark-qr", label: "Watermark & QR" },
  { href: "/tools/electricity-bill", label: "Electricity Slabs" },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      {/* Split Architectural Hero */}
      <section className="studio-panel studio-blueprint relative overflow-hidden rounded-3xl p-6 sm:p-9 lg:p-11">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              <span>Private Client-Side Workspace · No Account Needed</span>
            </div>

            <h1 className="font-display mt-5 text-3xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.06]">
              Every Document, Form &amp; Bill.{" "}
              <span className="text-[var(--accent-primary)]">Zero Uploads.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Edit and sign PDFs, convert PDF to Word or JPG, format exact-size
              CNIC and passport sheets, hit 20 KB form upload caps, and compute
              Pakistan taxes and electricity slabs—directly in browser memory.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/tools/pdf-editor"
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-3 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
              >
                <span>Launch PDF Editor</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tools/document-converter"
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-xs font-bold text-[var(--text-primary)] transition-all duration-200 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>PDF ↔ Word Converter</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                Quick Access:
              </span>
              {STUDIO_TAGS.map((tag) => (
                <Link
                  key={tag.href}
                  href={tag.href}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {tag.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Interactive 2x2 Pipeline Deck */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 shadow-lg backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                  Studio Launchpad
                </span>
                <span className="font-mono inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  LOCAL RAM READY
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {HERO_DECK.map(
                  ({ href, title, flow, accentVar, softVar, Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                          style={{
                            backgroundColor: softVar,
                            color: accentVar,
                          }}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-primary)]"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-3">
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {title}
                        </div>
                        <div className="font-mono mt-0.5 text-[10px] text-[var(--text-secondary)]">
                          {flow}
                        </div>
                      </div>
                    </Link>
                  ),
                )}
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-3.5 py-2.5 text-[11px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Camera className="h-3.5 w-3.5 text-[var(--cat-photo)]" aria-hidden="true" />
                  NADRA · FPSC · US Visa Presets
                </span>
                <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {TOOLS_REGISTRY.length} TOOLS
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Dark Telemetry / Privacy Strip */}
      <section
        aria-label="Platform capabilities"
        className="mt-6 grid grid-cols-2 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-inverted)] text-[var(--text-inverted)] shadow-md sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-4 sm:px-6 sm:py-5">
          <div className="font-mono text-lg font-bold text-blue-400 tabular-nums sm:text-xl">
            0 KB
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-300">
            Uploaded to Remote Servers
          </div>
        </div>
        <div className="p-4 sm:px-6 sm:py-5">
          <div className="font-mono text-lg font-bold text-white tabular-nums sm:text-xl">
            {TOOLS_REGISTRY.length} Tools
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-300">
            PDF, Word, Photo &amp; Finance
          </div>
        </div>
        <div className="p-4 sm:px-6 sm:py-5">
          <div className="font-mono text-lg font-bold text-orange-400 tabular-nums sm:text-xl">
            300 DPI
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-300">
            Exact A4 &amp; CNIC Print Output
          </div>
        </div>
        <div className="p-4 sm:px-6 sm:py-5">
          <div className="font-mono text-lg font-bold text-emerald-400 tabular-nums sm:text-xl">
            Instant
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-300">
            Runs Offline After Load
          </div>
        </div>
      </section>

      <AdSlot slotId="home-top-banner" format="horizontal" className="mt-6" />

      <ToolDirectory />

      {/* Architectural Guarantees Grid */}
      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="studio-panel rounded-2xl p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cat-pdf-soft)] text-[var(--cat-pdf)]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
            Magic-Byte Upload Shield
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Every photo, `.docx`, and PDF is verified by binary file signature
            in RAM before rendering—blocking `.svg` payloads and spoofed extensions.
          </p>
        </div>

        <div className="studio-panel rounded-2xl p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cat-photo-soft)] text-[var(--cat-photo)]">
            <Printer className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
            Portal-Exact Print Precision
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Built-in dimensions for NADRA, FPSC, PPSC, NTS, US Visa, Schengen,
            CR80 CNIC copies, and 300 DPI multi-photo A4 shop sheets.
          </p>
        </div>

        <div className="studio-panel rounded-2xl p-6">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--cat-finance-soft)] text-[var(--cat-finance)]">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-base font-bold text-[var(--text-primary)]">
            Transparent Editable Math
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Inspect slab breakdowns, raise tax impact, visual split bars, and
            customizable FCA/USD rates—plus copy formatted summaries cleanly.
          </p>
        </div>
      </section>

      <div className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] text-[var(--text-secondary)]">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>
          Open architecture static build verified with magic-byte upload checks &amp; strict CSP-ready headers.
        </span>
      </div>
    </div>
  );
}

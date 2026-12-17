import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  CreditCard,
  FilePenLine,
  Lock,
  Printer,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolDirectory } from "@/components/hub/ToolDirectory";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

const FEATURED_BENTO = [
  {
    href: "/tools/document-converter",
    title: "PDF ↔ Word & JPG",
    meta: "DOCX · PDF · PNG",
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
    Icon: RefreshCw,
  },
  {
    href: "/tools/pdf-editor",
    title: "Edit, Sign & Redact PDF",
    meta: "Text · Stamps · Rotate",
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
    Icon: FilePenLine,
  },
  {
    href: "/tools/cnic-print",
    title: "CNIC A4 Print Sheet",
    meta: "Exact 85.6 × 54 mm",
    accentVar: "var(--cat-photo)",
    softVar: "var(--cat-photo-soft)",
    Icon: CreditCard,
  },
  {
    href: "/tools/passport-photo",
    title: "Passport & Visa Crop",
    meta: "300 DPI · 6/8 A4 Grid",
    accentVar: "var(--cat-photo)",
    softVar: "var(--cat-photo-soft)",
    Icon: Camera,
  },
] as const;

const QUICK_SHORTCUTS = [
  { href: "/tools/pdf-compressor", label: "Shrink PDF < 1 MB" },
  { href: "/tools/image-compressor", label: "Resize 20–50 KB" },
  { href: "/tools/signature-maker", label: "Signature Cleaner" },
  { href: "/tools/watermark-qr", label: "Watermark & QR Card" },
  { href: "/tools/tax-calculator", label: "FBR & PSEB Tax" },
  { href: "/tools/electricity-bill", label: "Electricity Slabs" },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:py-10">
      <section className="bento-card studio-grid-bg relative overflow-hidden rounded-2xl p-6 sm:p-8 lg:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              <span>Zero Server Uploads · Instant Local Processing</span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
              Fix, Convert &amp; Calculate —{" "}
              <span className="text-[var(--accent-primary)]">
                Right Inside Your Browser.
              </span>
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
              Edit and compress PDFs, convert PDF to Word or JPG, format CNIC
              and passport print sheets, hit strict 20 KB portal limits, and
              compute Pakistan tax, electricity bills, Zakat, PTA duty, and loan
              EMIs privately.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/tools/document-converter"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
              >
                <span>Open PDF ↔ Word Converter</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tools/pdf-editor"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <FilePenLine className="h-4 w-4" aria-hidden="true" />
                <span>Edit &amp; Sign PDF</span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                No sign-up required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock
                  className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                Files stay on device
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Printer
                  className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                300 DPI print specs
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-4 shadow-sm backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <span>Featured Workflows</span>
                <span className="font-mono text-[var(--accent-primary)]">
                  {TOOLS_REGISTRY.length} TOOLS
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {FEATURED_BENTO.map(
                  ({ href, title, meta, accentVar, softVar, Icon }) => (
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
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {title}
                        </div>
                        <div className="font-mono mt-0.5 text-[10px] text-[var(--text-secondary)]">
                          {meta}
                        </div>
                      </div>
                    </Link>
                  ),
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 py-2.5 text-center tabular-nums">
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    0 KB
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)]">
                    Server Upload
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--accent-primary)]">
                    300 DPI
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)]">
                    Print Ready
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    100%
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)]">
                    Free Access
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Jump to:
          </span>
          {QUICK_SHORTCUTS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      <AdSlot slotId="home-top-banner" format="horizontal" className="mt-6" />

      <ToolDirectory />

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="bento-card rounded-2xl p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cat-pdf-soft)] text-[var(--cat-pdf)]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-sm font-bold text-[var(--text-primary)]">
            Magic-Byte Upload Protection
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            CNIC scans, photos, Word docs, and PDFs are verified by binary file
            signature in memory—blocking SVG scripts and malformed uploads.
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cat-photo-soft)] text-[var(--cat-photo)]">
            <Printer className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-sm font-bold text-[var(--text-primary)]">
            Exact Form &amp; Print Sizing
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Built-in dimensions for NADRA, FPSC, PPSC, NTS, US Visa, Schengen,
            CR80 ID cards, and 300 DPI A4 multi-photo print sheets.
          </p>
        </div>

        <div className="bento-card rounded-2xl p-5">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cat-finance-soft)] text-[var(--cat-finance)]">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-sm font-bold text-[var(--text-primary)]">
            Transparent Editable Calculators
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Inspect visual split bars and every slab line item—customize FCA,
            fixed charges, or USD rates and copy clean summaries in one click.
          </p>
        </div>
      </section>
    </div>
  );
}

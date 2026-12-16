import Link from "next/link";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolDirectory } from "@/components/hub/ToolDirectory";

const QUICK_SHORTCUTS = [
  { href: "/tools/pdf-editor", label: "Edit & Sign PDF" },
  { href: "/tools/document-converter", label: "PDF ↔ Word / JPG" },
  { href: "/tools/pdf-compressor", label: "Compress PDF" },
  { href: "/tools/cnic-print", label: "CNIC A4 Print" },
  { href: "/tools/passport-photo", label: "Passport / A4 Sheet" },
  { href: "/tools/image-compressor", label: "Resize under 20–50 KB" },
  { href: "/tools/tax-calculator", label: "FBR Salary & PSEB Tax" },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <section className="border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Offline-Capable Browser Utilities
        </p>
        <h1 className="mt-2 max-w-3xl text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Online Form Photo, PDF &amp; Pakistan Finance Tools
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Prepare passport photos, hit strict KB upload limits, combine PDFs,
          and calculate Pakistan salary tax, electricity slabs, Zakat, PTA
          duties, and loan EMIs—without uploading files to any server.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[var(--text-secondary)]">
            Quick launch:
          </span>
          {QUICK_SHORTCUTS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      <AdSlot slotId="home-top-banner" format="horizontal" className="mt-6" />

      <ToolDirectory />

      <section className="mt-10 grid gap-6 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Local-Only File Handling
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            CNIC scans, passport photos, and PDFs are validated by file header
            signature and processed strictly in browser memory.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Exact Portal Specifications
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Presets match NADRA, FPSC, PPSC, NTS, US Visa, and Schengen sizing,
            plus printable 300 DPI A4 layouts with cut marks.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Editable Pakistan Calculators
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            See every slab line item and customize FCA, fixed charges, or USD
            exchange rates to match your current statement.
          </p>
        </div>
      </section>
    </div>
  );
}

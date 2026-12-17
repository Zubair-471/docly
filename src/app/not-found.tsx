import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileSearch } from "lucide-react";
import { BRAND } from "@/lib/brand";

const POPULAR_TOOLS = [
  { href: "/tools/pdf-editor", label: "Edit & Sign PDF" },
  { href: "/tools/document-converter", label: "PDF to Word & JPG" },
  { href: "/tools/cnic-print", label: "CNIC A4 Print Maker" },
  { href: "/tools/passport-photo", label: "Passport Photo Maker" },
  { href: "/tools/image-compressor", label: "Compress Image to 20 KB" },
  { href: "/tools/tax-calculator", label: "Pakistan Tax Calculator" },
] as const;

export default function NotFound() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="studio-panel studio-blueprint rounded-3xl p-6 text-center sm:p-10">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
          <FileSearch className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="font-mono mt-4 text-xs font-semibold uppercase tracking-widest text-[var(--accent-primary)]">
          Error 404
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
          The page or tool link you opened does not exist or may have moved.
          All {BRAND.name} PDF, photo, and Pakistan tax tools remain available from
          our main directory.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[var(--accent-primary)] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[var(--accent-primary-hover)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to All Tools
          </Link>
        </div>

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-6 text-left">
          <h2 className="font-mono text-center text-[11px] font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            Popular {BRAND.name} Tools
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {POPULAR_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <span>{tool.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

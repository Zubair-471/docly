import Link from "next/link";
import { DoclyLogo } from "@/components/brand/DoclyLogo";
import { BRAND } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div className="space-y-3">
            <DoclyLogo size="sm" showMotto />
            <p className="max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
              Browser-local document, photo, and Pakistan finance tools. Your
              files stay on your device with zero server uploads.
            </p>
            <div className="font-mono inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              100% CLIENT-SIDE
            </div>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--text-primary)]">
              Popular &amp; Hubs
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <Link
                  href="/#tools"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  All Tools Directory
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/cnic-print"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  CNIC Front/Back A4 Print
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/document-converter"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  PDF &amp; Word Converter
                </Link>
              </li>
              <li>
                <Link
                  href="/tax"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Salary Tax Tables
                </Link>
              </li>
              <li>
                <Link
                  href="/guides"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Guides &amp; Tutorials
                </Link>
              </li>
              <li>
                <Link
                  href="/updates"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Updates &amp; Alerts
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--text-primary)]">
              Trust &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              <li>
                <Link
                  href="/about"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  About {BRAND.name}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Calculation Disclaimer
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  prefetch={false}
                  className="transition-colors hover:text-[var(--accent-link)]"
                >
                  Contact
                </Link>
              </li>
              {BRAND.supportUrl && (
                <li>
                  <a
                    href={BRAND.supportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--accent-link)] transition-colors hover:underline"
                  >
                    Support {BRAND.name}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[var(--border-subtle)] pt-6 text-[11px] text-[var(--text-secondary)] sm:flex-row sm:items-center">
          <span>
            &copy; {new Date().getFullYear()} {BRAND.name} · {BRAND.motto}
          </span>
          <span className="font-mono">Your files stay on your device</span>
        </div>
      </div>
    </footer>
  );
}

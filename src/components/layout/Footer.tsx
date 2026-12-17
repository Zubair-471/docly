import Link from "next/link";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export function Footer() {
  const photoPdf = TOOLS_REGISTRY.filter((t) => t.category === "photo-pdf");
  const finance = TOOLS_REGISTRY.filter((t) => t.category === "finance");

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-teal-800 text-xs font-extrabold text-white shadow-xs">
                FD
              </span>
              <span className="font-display text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                FixMyDocs
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Browser-native document preparation and Pakistan financial
              calculators. Photos and PDFs stay in your browser and are never
              uploaded.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Photo &amp; PDF Tools
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              {photoPdf.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="hover:text-[var(--text-primary)]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Finance Calculators
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              {finance.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="hover:text-[var(--text-primary)]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Site &amp; Legal
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[var(--text-secondary)]">
              <li>
                <Link href="/about" className="hover:text-[var(--text-primary)]">
                  About FixMyDocs
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-[var(--text-primary)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="hover:text-[var(--text-primary)]"
                >
                  Calculation Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-4 text-[11px] text-[var(--text-secondary)]">
          All media processing runs client-side in browser memory. Calculation
          outputs are estimates; verify official filings with FBR, DISCOs, or PTA
          DIRBS.
        </div>
      </div>
    </footer>
  );
}

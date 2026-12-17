import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export function Footer() {
  const pdfAndConverters = TOOLS_REGISTRY.filter((t) =>
    ["pdf-editor", "document-converter", "pdf-compressor", "pdf-tools", "watermark-qr"].includes(t.id),
  );
  const photoAndFinance = TOOLS_REGISTRY.filter(
    (t) => !pdfAndConverters.some((p) => p.id === t.id),
  );

  return (
    <footer className="mt-12 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-inverted)] text-xs font-extrabold text-white dark:bg-[var(--accent-primary)]">
                {BRAND.name.slice(0, 1)}
              </span>
              <span className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]">
                {BRAND.name}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Free document, photo, and Pakistan finance utilities that work
              right inside your browser—with zero uploads and no sign-ups.
            </p>
            <div className="font-mono inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              PRIVATE IN-BROWSER TOOLS
            </div>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--text-primary)]">
              PDF &amp; Converters
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              {pdfAndConverters.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="transition-colors hover:text-[var(--accent-primary)]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--text-primary)]">
              Forms &amp; Finance
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
              {photoAndFinance.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="transition-colors hover:text-[var(--accent-primary)]"
                  >
                    {tool.shortTitle}
                  </Link>
                </li>
              ))}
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
                  className="transition-colors hover:text-[var(--accent-primary)]"
                >
                  About {BRAND.name}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[var(--accent-primary)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="transition-colors hover:text-[var(--accent-primary)]"
                >
                  Calculation Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[var(--border-subtle)] pt-6 text-[11px] text-[var(--text-secondary)] sm:flex-row sm:items-center">
          <span>
            &copy; {new Date().getFullYear()} {BRAND.name} · {BRAND.motto}
          </span>
          <span className="font-mono">
            Your files stay on your device
          </span>
        </div>
      </div>
    </footer>
  );
}

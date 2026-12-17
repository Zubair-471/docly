"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const NAV_LINKS = [
  { href: "/tools/pdf-editor", label: "Edit PDF" },
  { href: "/tools/document-converter", label: "PDF ↔ Word" },
  { href: "/tools/pdf-compressor", label: "Compress" },
  { href: "/tools/cnic-print", label: "CNIC Print" },
  { href: "/tools/passport-photo", label: "Passport" },
  { href: "/tools/tax-calculator", label: "Tax" },
  { href: "/tools/electricity-bill", label: "Electricity" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3.5 py-2 shadow-sm backdrop-blur-xl sm:px-4">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-inverted)] text-xs font-extrabold tracking-tight text-white shadow-xs transition-transform duration-200 group-hover:scale-105 dark:bg-[var(--accent-primary)]">
            FD
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-surface)] bg-emerald-500"
            />
          </span>
          <div className="leading-none">
            <span className="font-display block text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
              FixMyDocs
            </span>
            <span className="font-mono hidden text-[10px] font-medium tracking-wider text-[var(--text-secondary)] uppercase sm:block">
              Zero-Upload Studio
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 rounded-xl bg-[var(--bg-elevated)]/80 p-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                  active
                    ? "bg-[var(--bg-surface)] font-semibold text-[var(--accent-primary)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/tools/document-converter"
            className="hidden items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)] xl:inline-flex"
          >
            <span>Convert</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="mx-auto mt-2 max-w-6xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-xl lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-[var(--text-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                </Link>
              );
            })}
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
            >
              <span>About FixMyDocs</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

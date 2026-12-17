"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { DoclyLogo } from "@/components/brand/DoclyLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const NAV_LINKS = [
  { href: "/#tools", label: "All Tools" },
  { href: "/tools/document-converter", label: "PDF & Word" },
  { href: "/tools/cnic-print", label: "Photo & CNIC" },
  { href: "/tools/tax-calculator", label: "Tax & Bills" },
  { href: "/guides", label: "Guides" },
] as const;

export function Header() {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 shadow-sm sm:px-4">
        <Link
          href="/"
          aria-label="Docly home"
          className="group flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
        >
          <DoclyLogo showMotto />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-xl bg-[var(--bg-elevated)]/80 p-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/#tools"
                ? pathname === "/"
                : item.href === "/guides"
                  ? pathname === "/guides" || pathname.startsWith("/guides/")
                  : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                  active
                    ? "bg-[var(--bg-surface)] font-semibold text-[var(--accent-link)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] lg:hidden"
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/#tools"
                  ? pathname === "/"
                  : item.href === "/guides"
                    ? pathname === "/guides" || pathname.startsWith("/guides/")
                    : pathname === item.href;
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
          </div>
        </nav>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { DoclyLogo } from "@/components/brand/DoclyLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

interface NavCategory {
  id: string;
  label: string;
  items: { href: string; label: string; badge?: string }[];
}

const PDF_IDS = new Set([
  "pdf-editor",
  "document-converter",
  "pdf-compressor",
  "pdf-tools",
  "watermark-qr",
]);

const PHOTO_CAREER_IDS = new Set([
  "passport-photo",
  "image-compressor",
  "cnic-print",
  "signature-maker",
  "cv-builder",
  "invoice-generator",
]);

function buildNavCategories(): NavCategory[] {
  const pdfItems = TOOLS_REGISTRY.filter((t) => PDF_IDS.has(t.id)).map((t) => ({
    href: t.href,
    label: t.shortTitle,
    badge: t.badge,
  }));
  const photoItems = TOOLS_REGISTRY.filter((t) => PHOTO_CAREER_IDS.has(t.id)).map(
    (t) => ({
      href: t.href,
      label: t.shortTitle,
      badge: t.badge,
    }),
  );
  const financeItems = [
    ...TOOLS_REGISTRY.filter((t) => t.category === "finance").map((t) => ({
      href: t.href,
      label: t.shortTitle,
      badge: t.badge,
    })),
    { href: "/tax", label: "Salary Tax Tables", badge: "50k–1M" },
  ];

  return [
    { id: "pdf", label: "PDF & Docs", items: pdfItems },
    { id: "photo", label: "Photo, ID & Career", items: photoItems },
    { id: "finance", label: "Pakistan Finance", items: financeItems },
  ];
}

const NAV_CATEGORIES = buildNavCategories();

export function Header() {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>("pdf");
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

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
          ref={navRef}
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-xl bg-[var(--bg-elevated)]/80 p-1 lg:flex"
        >
          {NAV_CATEGORIES.map((cat) => {
            const isOpen = openDropdown === cat.id;
            const hasActive = cat.items.some((item) => pathname === item.href);
            return (
              <div key={cat.id} className="relative">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === cat.id ? null : cat.id))
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                    isOpen || hasActive
                      ? "bg-[var(--bg-surface)] font-semibold text-[var(--accent-link)] shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{cat.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={`${cat.label} tools`}
                    className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-xl"
                  >
                    <div className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      {cat.label}
                    </div>
                    <ul className="space-y-0.5">
                      {cat.items.map((item) => {
                        const active = pathname === item.href;
                        return (
                          <li key={item.href} role="none">
                            <Link
                              role="menuitem"
                              href={item.href}
                              prefetch={false}
                              onClick={() => setOpenDropdown(null)}
                              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors ${
                                active
                                  ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                                  : "text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                              }`}
                            >
                              <span>{item.label}</span>
                              {item.badge && (
                                <span className="rounded-md bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                                  {item.badge}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            href="/guides"
            prefetch={false}
            aria-current={
              pathname === "/guides" || pathname.startsWith("/guides/")
                ? "page"
                : undefined
            }
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
              pathname === "/guides" || pathname.startsWith("/guides/")
                ? "bg-[var(--bg-surface)] font-semibold text-[var(--accent-link)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Guides
          </Link>

          <Link
            href="/updates"
            prefetch={false}
            aria-current={pathname === "/updates" ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
              pathname === "/updates"
                ? "bg-[var(--bg-surface)] font-semibold text-[var(--accent-link)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Updates
          </Link>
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
          className="mx-auto mt-2 max-w-6xl space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-xl lg:hidden"
        >
          {NAV_CATEGORIES.map((cat) => {
            const expanded = mobileExpanded === cat.id;
            return (
              <div
                key={cat.id}
                className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() =>
                    setMobileExpanded((prev) => (prev === cat.id ? null : cat.id))
                  }
                  className="flex min-h-11 w-full items-center justify-between px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <span>{cat.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      expanded ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div className="grid grid-cols-1 gap-1.5 border-t border-[var(--border-subtle)] p-2 sm:grid-cols-2">
                    {cat.items.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-10 items-center justify-between rounded-lg px-3 py-1.5 text-xs ${
                            active
                              ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-soft-text)]"
                              : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                          }`}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href="/guides"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <span>Guides</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
            <Link
              href="/updates"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <span>Updates</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

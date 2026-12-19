"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Clock, Search, Wrench, X } from "lucide-react";
import type { GuideCategory } from "@/lib/guides";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export interface GuideCardSummary {
  slug: string;
  headline: string;
  description: string;
  category: GuideCategory;
  categoryLabel: string;
  primaryToolId: string;
  readingMinutes: number;
  wordCount: number;
  keywords: readonly string[];
}

interface GuideDirectoryProps {
  guides: readonly GuideCardSummary[];
}

const FILTER_TABS: ReadonlyArray<{
  id: "all" | GuideCategory;
  label: string;
}> = [
  { id: "all", label: "All Guides" },
  { id: "photos-forms", label: "Photos & Forms" },
  { id: "pdf-converters", label: "PDF & Converters" },
  { id: "finance", label: "Pakistan Finance" },
];

export function GuideDirectory({ guides }: GuideDirectoryProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | GuideCategory>("all");

  const toolMap = useMemo(
    () => new Map(TOOLS_REGISTRY.map((t) => [t.id, t])),
    [],
  );

  const counts = useMemo(
    () => ({
      all: guides.length,
      "photos-forms": guides.filter((g) => g.category === "photos-forms").length,
      "pdf-converters": guides.filter((g) => g.category === "pdf-converters")
        .length,
      finance: guides.filter((g) => g.category === "finance").length,
    }),
    [guides],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guides.filter((guide) => {
      if (category !== "all" && guide.category !== category) return false;
      if (!q) return true;
      const tool = toolMap.get(guide.primaryToolId);
      const haystack = [
        guide.headline,
        guide.description,
        guide.categoryLabel,
        tool?.shortTitle ?? "",
        ...guide.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, guides, query, toolMap]);

  return (
    <section aria-label="Guides directory" className="mt-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter guides by topic"
          className="flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(tab.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-xs"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                  }`}
                >
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <label htmlFor="guide-search" className="sr-only">
            Search guides
          </label>
          <input
            id="guide-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FPSC, CNIC, HEC, FBR, Zakat..."
            className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-11 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear guide search"
              className="absolute top-1/2 right-1 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="studio-card mt-6 rounded-2xl p-8 text-center"
        >
          <p className="text-base font-semibold text-[var(--text-primary)]">
            No matching guides found
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Try clearing your search or switching back to All Guides.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => {
            const primaryTool = toolMap.get(guide.primaryToolId);
            return (
              <article
                key={guide.slug}
                className="studio-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <span className="shrink-0 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent-soft-text)]">
                      {guide.categoryLabel}
                    </span>
                    <span className="font-mono inline-flex items-center gap-1 whitespace-nowrap text-xs text-[var(--text-secondary)] tabular-nums">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {guide.readingMinutes} min · {guide.wordCount} words
                    </span>
                  </div>

                  <h2 className="font-display mt-3 text-lg font-bold leading-snug text-[var(--text-primary)]">
                    <Link
                      href={`/guides/${guide.slug}`}
                      prefetch={false}
                      className="hover:text-[var(--accent-link)] hover:underline"
                    >
                      {guide.headline}
                    </Link>
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {guide.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                  <Link
                    href={`/guides/${guide.slug}`}
                    prefetch={false}
                    aria-label={`Read guide: ${guide.headline}`}
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--accent-link)] hover:underline"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Read guide</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {primaryTool && (
                    <Link
                      href={primaryTool.href}
                      prefetch={false}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
                    >
                      <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{primaryTool.shortTitle}</span>
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

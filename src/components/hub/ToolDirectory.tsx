"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Calculator,
  Camera,
  CreditCard,
  FileDown,
  FilePenLine,
  FileText,
  Minimize2,
  PenTool,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import {
  TOOLS_REGISTRY,
  type ToolCategory,
  type ToolDefinition,
} from "@/lib/tools-registry";

type FilterCategory = "all" | ToolCategory;

const PHOTO_TOOL_IDS = new Set([
  "passport-photo",
  "image-compressor",
  "cnic-print",
  "signature-maker",
]);

function getToolVisuals(tool: ToolDefinition) {
  let Icon = Sparkles;
  switch (tool.id) {
    case "passport-photo":
      Icon = Camera;
      break;
    case "image-compressor":
      Icon = Minimize2;
      break;
    case "pdf-tools":
      Icon = FileText;
      break;
    case "pdf-editor":
      Icon = FilePenLine;
      break;
    case "document-converter":
      Icon = RefreshCw;
      break;
    case "pdf-compressor":
      Icon = FileDown;
      break;
    case "cnic-print":
      Icon = CreditCard;
      break;
    case "signature-maker":
      Icon = PenTool;
      break;
    case "watermark-qr":
      Icon = ShieldCheck;
      break;
    case "electricity-bill":
      Icon = Zap;
      break;
    case "tax-calculator":
      Icon = Calculator;
      break;
    default:
      Icon = Sparkles;
  }

  if (tool.category === "finance") {
    return {
      Icon,
      accentVar: "var(--cat-finance)",
      softVar: "var(--cat-finance-soft)",
      groupLabel: "Finance",
    };
  }
  if (PHOTO_TOOL_IDS.has(tool.id)) {
    return {
      Icon,
      accentVar: "var(--cat-photo)",
      softVar: "var(--cat-photo-soft)",
      groupLabel: "Photo & Print",
    };
  }
  return {
    Icon,
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
    groupLabel: "PDF & Docs",
  };
}

export function ToolDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FilterCategory>("all");

  const normalizedQuery = query.trim().toLowerCase();
  const filteredTools = TOOLS_REGISTRY.filter((tool) => {
    if (category !== "all" && tool.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      tool.title.toLowerCase().includes(normalizedQuery) ||
      tool.shortTitle.toLowerCase().includes(normalizedQuery) ||
      tool.description.toLowerCase().includes(normalizedQuery) ||
      tool.keywords.some((kw) => kw.includes(normalizedQuery))
    );
  });

  return (
    <section aria-label="All tools directory" className="mt-8">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Tool category filter"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1"
        >
          {(
            [
              { id: "all", label: `All Tools (${TOOLS_REGISTRY.length})` },
              { id: "photo-pdf", label: "Photo, PDF & Converters" },
              { id: "finance", label: "Pakistan Finance" },
            ] satisfies { id: FilterCategory; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={category === tab.id}
              onClick={() => setCategory(tab.id)}
              className={`min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                category === tab.id
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search tools</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by pdf to word, edit, compress, cnic, tax…"
            className="min-h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-9 pl-10 text-xs text-[var(--text-primary)] shadow-xs placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      {filteredTools.length === 0 ? (
        <div className="bento-card mt-6 rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
          <p>
            No tools matched &ldquo;{query}&rdquo;. Clear the search box to
            view all {TOOLS_REGISTRY.length} tools.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool, index) => {
            const { Icon, accentVar, softVar, groupLabel } =
              getToolVisuals(tool);
            const isFlagship =
              category === "all" && !normalizedQuery && index < 2;

            return (
              <Link
                key={tool.id}
                href={tool.href}
                className={`bento-card group flex flex-col justify-between rounded-2xl p-5 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                  isFlagship
                    ? "ring-1 ring-[var(--accent-primary)]/15"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: softVar,
                        color: accentVar,
                      }}
                    >
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                        {groupLabel}
                      </span>
                      <span
                        className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: softVar,
                          color: accentVar,
                        }}
                      >
                        {tool.badge}
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-4 text-[15px] font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {tool.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>Open utility</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

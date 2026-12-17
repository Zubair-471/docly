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

const FLAGSHIP_IDS = new Set(["pdf-editor", "document-converter"]);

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
      groupLabel: "Photo & ID",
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

  const showSpotlightSplit = category === "all" && !normalizedQuery;
  const flagshipTools = showSpotlightSplit
    ? filteredTools.filter((t) => FLAGSHIP_IDS.has(t.id))
    : [];
  const matrixTools = showSpotlightSplit
    ? filteredTools.filter((t) => !FLAGSHIP_IDS.has(t.id))
    : filteredTools;

  return (
    <section aria-label="All tools directory" className="mt-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Tool category filter"
          className="inline-flex flex-wrap gap-1 rounded-xl bg-[var(--bg-elevated)] p-1"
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
                  ? "bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs"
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
            placeholder="Search PDF to Word, edit, compress, CNIC, tax…"
            className="min-h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 py-2 pr-9 pl-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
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
        <div className="studio-panel mt-5 rounded-2xl p-10 text-center text-sm text-[var(--text-secondary)]">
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
            className="mt-4 inline-flex min-h-9 items-center rounded-xl bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {flagshipTools.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-2">
              {flagshipTools.map((tool) => {
                const { Icon, accentVar, softVar, groupLabel } =
                  getToolVisuals(tool);
                return (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    className="studio-panel group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                          style={{
                            backgroundColor: softVar,
                            color: accentVar,
                          }}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className="font-mono rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
                              style={{
                                backgroundColor: softVar,
                                color: accentVar,
                              }}
                            >
                              Flagship · {groupLabel}
                            </span>
                            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                              {tool.badge}
                            </span>
                          </div>
                          <h2 className="font-display mt-2 text-lg font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                            {tool.title}
                          </h2>
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                      {tool.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs font-bold text-[var(--accent-primary)]">
                      <div className="font-mono flex flex-wrap gap-1.5 text-[10px] font-medium text-[var(--text-secondary)]">
                        {tool.keywords.slice(0, 4).map((kw) => (
                          <span
                            key={kw}
                            className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 uppercase"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        Open workspace
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matrixTools.map((tool) => {
              const { Icon, accentVar, softVar, groupLabel } =
                getToolVisuals(tool);
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  className="studio-panel group flex flex-col justify-between rounded-2xl p-5 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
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
                        <span className="font-mono rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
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

                    <h2 className="font-display mt-4 text-[15px] font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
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
        </div>
      )}
    </section>
  );
}

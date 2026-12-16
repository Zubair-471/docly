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
  Zap,
} from "lucide-react";
import { TOOLS_REGISTRY, type ToolCategory } from "@/lib/tools-registry";

type FilterCategory = "all" | ToolCategory;

function getToolIcon(id: string) {
  switch (id) {
    case "passport-photo":
      return Camera;
    case "image-compressor":
      return Minimize2;
    case "pdf-tools":
      return FileText;
    case "pdf-editor":
      return FilePenLine;
    case "document-converter":
      return RefreshCw;
    case "pdf-compressor":
      return FileDown;
    case "cnic-print":
      return CreditCard;
    case "signature-maker":
      return PenTool;
    case "watermark-qr":
      return ShieldCheck;
    case "electricity-bill":
      return Zap;
    case "tax-calculator":
      return Calculator;
    default:
      return Sparkles;
  }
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
      tool.description.toLowerCase().includes(normalizedQuery) ||
      tool.keywords.some((kw) => kw.includes(normalizedQuery))
    );
  });

  return (
    <section aria-label="All tools directory" className="mt-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Tool category filter"
          className="inline-flex flex-wrap gap-1 rounded-lg bg-[var(--bg-elevated)] p-1"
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
              className={`min-h-8 rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                category === tab.id
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search tools</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by pdf to word, edit, compress, cnic, 50kb, tax…"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </label>
      </div>

      {filteredTools.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No tools matched &ldquo;{query}&rdquo;. Clear the search box to view
          all 6 tools.
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const Icon = getToolIcon(tool.id);
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                      {tool.badge}
                    </span>
                  </div>

                  <h2 className="mt-4 text-base font-semibold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {tool.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--accent-primary)]">
                  <span>Open utility</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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

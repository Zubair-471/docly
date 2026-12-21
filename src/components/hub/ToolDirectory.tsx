"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Calculator,
  Camera,
  ChevronDown,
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
import { TOOLS_REGISTRY, type ToolDefinition } from "@/lib/tools-registry";

type GroupId = "pdf" | "photo-career" | "finance";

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

interface CategoryGroup {
  id: GroupId;
  title: string;
  subtitle: string;
  accentVar: string;
  softVar: string;
  tools: ToolDefinition[];
}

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
    };
  }
  if (PHOTO_CAREER_IDS.has(tool.id)) {
    return {
      Icon,
      accentVar: "var(--cat-photo)",
      softVar: "var(--cat-photo-soft)",
    };
  }
  return {
    Icon,
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
  };
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "pdf",
    title: "PDF & Document Tools",
    subtitle: "Edit, merge, split, compress, convert & watermark",
    accentVar: "var(--cat-pdf)",
    softVar: "var(--cat-pdf-soft)",
    tools: TOOLS_REGISTRY.filter((t) => PDF_IDS.has(t.id)),
  },
  {
    id: "photo-career",
    title: "Photo, ID & Career",
    subtitle: "Passport photos, CNIC print, KB shrink, CV & invoices",
    accentVar: "var(--cat-photo)",
    softVar: "var(--cat-photo-soft)",
    tools: TOOLS_REGISTRY.filter((t) => PHOTO_CAREER_IDS.has(t.id)),
  },
  {
    id: "finance",
    title: "Pakistan Finance & Study",
    subtitle: "FBR tax, property/vehicle WHT, bills, Zakat, CGPA & merit",
    accentVar: "var(--cat-finance)",
    softVar: "var(--cat-finance-soft)",
    tools: TOOLS_REGISTRY.filter((t) => t.category === "finance"),
  },
];

function ToolCard({ tool }: { tool: ToolDefinition }) {
  const { Icon, accentVar, softVar } = getToolVisuals(tool);
  return (
    <Link
      href={tool.href}
      prefetch={false}
      className="group studio-card flex h-full flex-col justify-between rounded-2xl p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: softVar, color: accentVar }}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <span
            className="rounded-lg px-2 py-0.5 text-[11px] font-semibold"
            style={{ backgroundColor: softVar, color: accentVar }}
          >
            {tool.badge}
          </span>
        </div>

        <h3 className="font-display mt-3 text-base font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
          {tool.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--accent-link)]">
        <span>Open tool</span>
        <ArrowUpRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

export function ToolDirectory() {
  const [query, setQuery] = useState("");
  const [openGroup, setOpenGroup] = useState<GroupId | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const searchResults = normalizedQuery
    ? TOOLS_REGISTRY.filter(
        (tool) =>
          tool.title.toLowerCase().includes(normalizedQuery) ||
          tool.shortTitle.toLowerCase().includes(normalizedQuery) ||
          tool.description.toLowerCase().includes(normalizedQuery) ||
          tool.keywords.some((kw) => kw.includes(normalizedQuery)),
      )
    : null;

  const activeGroup = CATEGORY_GROUPS.find((g) => g.id === openGroup) ?? null;

  return (
    <section
      id="tools"
      aria-label="Browse tools by category"
      className="mt-8 scroll-mt-24 space-y-4"
    >
      {/* Header + Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Browse All {TOOLS_REGISTRY.length} Tools by Category
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Click a category below to open its tools dropdown, or search directly.
          </p>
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search PDF, CNIC, 20 KB, tax, CGPA..."
            className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pr-10 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent-primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      {/* Live Search Mode */}
      {searchResults ? (
        searchResults.length === 0 ? (
          <div className="studio-card rounded-2xl p-8 text-center">
            <p className="font-display text-base font-semibold text-[var(--text-primary)]">
              No matching tool for &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Try keywords like &ldquo;CNIC&rdquo;, &ldquo;20 KB&rdquo;,
              &ldquo;Word&rdquo;, &ldquo;CGPA&rdquo;, or &ldquo;tax&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {searchResults.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )
      ) : (
        <>
          {/* 3 Clean Main Category Dropdown Triggers */}
          <div className="grid gap-3 md:grid-cols-3">
            {CATEGORY_GROUPS.map((group) => {
              const isOpen = openGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenGroup((prev) => (prev === group.id ? null : group.id))
                  }
                  className={`studio-card flex min-h-20 w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all duration-150 ${
                    isOpen
                      ? "border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20"
                      : "hover:border-[var(--accent-primary)]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[10px] font-bold"
                        style={{
                          backgroundColor: group.softVar,
                          color: group.accentVar,
                        }}
                      >
                        {group.tools.length} tools
                      </span>
                      <h3 className="font-display truncate text-sm font-bold text-[var(--text-primary)]">
                        {group.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {group.subtitle}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[var(--accent-link)]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Expanded Category Dropdown Panel */}
          {activeGroup && (
            <div
              role="region"
              aria-label={`${activeGroup.title} tools`}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 p-4 sm:p-5"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {activeGroup.title} ({activeGroup.tools.length})
                </span>
                <button
                  type="button"
                  onClick={() => setOpenGroup(null)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Close
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {activeGroup.tools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

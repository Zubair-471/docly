"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Calculator,
  Camera,
  ChevronDown,
  CreditCard,
  FileDown,
  FilePenLine,
  FileText,
  GraduationCap,
  Minimize2,
  PenTool,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  UserSquare2,
  X,
  Zap,
} from "lucide-react";
import { TOOLS_REGISTRY, type ToolDefinition } from "@/lib/tools-registry";

interface DirectoryTaskGroup {
  id: string;
  title: string;
  toolIds: readonly string[];
}

const TASK_GROUPS: readonly DirectoryTaskGroup[] = [
  {
    id: "photos-id",
    title: "Photos & ID",
    toolIds: ["passport-photo", "cnic-print", "image-compressor", "signature-maker"],
  },
  {
    id: "pdf",
    title: "PDF",
    toolIds: ["pdf-editor", "pdf-compressor", "pdf-tools", "watermark-qr"],
  },
  {
    id: "convert",
    title: "Convert",
    toolIds: ["document-converter"],
  },
  {
    id: "money-pk",
    title: "Money & Pakistan",
    toolIds: ["tax-calculator", "electricity-bill", "finance-calculators", "property-vehicle-tax"],
  },
  {
    id: "study-career",
    title: "Study & Career",
    toolIds: ["cgpa-calculator", "aggregate-calculator", "cv-builder", "invoice-generator"],
  },
];

const SHORT_SUMMARIES: Record<string, string> = {
  "passport-photo": "Crop NADRA, FPSC, or visa photos onto A4 sheets.",
  "cnic-print": "Print front and back CNIC at exact 85.6 × 54 mm.",
  "image-compressor": "Shrink photos to 15 KB, 20 KB, or 50 KB.",
  "signature-maker": "Clean paper signatures into sharp transparent PNGs.",
  "pdf-editor": "Sign, fill, whiteout, draw, or reorder PDF pages.",
  "pdf-compressor": "Reduce PDF size for HEC and job portals.",
  "pdf-tools": "Merge PDFs, split pages, or combine photos to PDF.",
  "watermark-qr": "Add protective text stamps or printable QR posters.",
  "document-converter": "Convert PDF, Word (.docx), text, and images locally.",
  "tax-calculator": "Compute monthly FBR salary tax and PSEB export rates.",
  "electricity-bill": "Estimate DISCO slabs, GST, and protected-tier totals.",
  "finance-calculators": "Calculate 2.5% Zakat, PTA phone duty, and EMIs.",
  "property-vehicle-tax": "Estimate FBR 236C, 236K, and 231B withholding tax.",
  "cgpa-calculator": "Calculate SGPA and CGPA for HEC and Pakistani universities.",
  "aggregate-calculator": "Combine Matric, FSc, and entry test merit weights.",
  "cv-builder": "Create ATS-friendly English or Urdu RTL resumes.",
  "invoice-generator": "Export USD or PKR freelancer invoices with PSEB/NTN.",
};

function getToolIcon(id: string) {
  switch (id) {
    case "passport-photo":
      return Camera;
    case "cnic-print":
      return CreditCard;
    case "image-compressor":
      return Minimize2;
    case "signature-maker":
      return PenTool;
    case "pdf-editor":
      return FilePenLine;
    case "pdf-compressor":
      return FileDown;
    case "pdf-tools":
      return FileText;
    case "watermark-qr":
      return ShieldCheck;
    case "document-converter":
      return RefreshCw;
    case "tax-calculator":
      return Calculator;
    case "electricity-bill":
      return Zap;
    case "property-vehicle-tax":
      return Building2;
    case "cgpa-calculator":
    case "aggregate-calculator":
      return GraduationCap;
    case "cv-builder":
      return UserSquare2;
    case "invoice-generator":
      return Receipt;
    default:
      return Calculator;
  }
}

function CompactToolRow({ tool }: { tool: ToolDefinition }) {
  const Icon = getToolIcon(tool.id);
  const summary = SHORT_SUMMARIES[tool.id] ?? tool.description;
  return (
    <Link
      href={tool.href}
      prefetch={false}
      className="group flex min-h-14 items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors duration-150 hover:border-[var(--accent-primary)]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--accent-link)]">
          <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
            {tool.title}
          </div>
          <p className="truncate text-xs text-[var(--text-secondary)]">
            {summary}
          </p>
        </div>
      </div>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-link)]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </Link>
  );
}

export function ToolDirectory() {
  const [query, setQuery] = useState("");
  const [openGroupId, setOpenGroupId] = useState<string | null>("photos-id");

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

  return (
    <section
      id="tools"
      aria-label="Tools directory"
      className="mt-10 scroll-mt-24 space-y-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            All {TOOLS_REGISTRY.length} tools, grouped by task
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Pick a category to expand its tools, or search by task.
          </p>
        </div>

        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Search tools</span>
          <Search
            className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search CNIC, 20 KB, PDF, CGPA..."
            className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pe-10 ps-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--accent-primary)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 end-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      {searchResults ? (
        searchResults.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 text-start">
            <p className="font-display text-base font-semibold text-[var(--text-primary)]">
              No tool matched &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Try &ldquo;CNIC&rdquo;, &ldquo;20 KB&rdquo;, &ldquo;Word&rdquo;,
              &ldquo;CGPA&rdquo;, or &ldquo;tax&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {searchResults.map((tool) => (
              <CompactToolRow key={tool.id} tool={tool} />
            ))}
          </div>
        )
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          {TASK_GROUPS.map((group) => {
            const tools = group.toolIds
              .map((id) => TOOLS_REGISTRY.find((t) => t.id === id))
              .filter((t): t is ToolDefinition => Boolean(t));
            const isOpen = openGroupId === group.id;

            return (
              <div key={group.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenGroupId((prev) => (prev === group.id ? null : group.id))
                  }
                  className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3.5 text-start transition-colors duration-150 hover:bg-[var(--bg-elevated)]/60"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {group.title}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {tools.length} {tools.length === 1 ? "tool" : "tools"}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[var(--accent-link)]" : ""
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div
                    role="region"
                    aria-label={`${group.title} tools`}
                    className="grid gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4 sm:grid-cols-2"
                  >
                    {tools.map((tool) => (
                      <CompactToolRow key={tool.id} tool={tool} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Calculator, Camera, FileText, RefreshCw } from "lucide-react";

type TaskKey = "photo" | "pdf" | "finance" | "convert";

const TASK_CHOICES: {
  id: TaskKey;
  title: string;
  subtitle: string;
  Icon: typeof Camera;
  tools: { href: string; label: string; hint: string }[];
}[] = [
  {
    id: "photo",
    title: "Photo & ID",
    subtitle: "Passport grids, CNIC A4 sheet, 20 KB resize",
    Icon: Camera,
    tools: [
      {
        href: "/tools/passport-photo",
        label: "Passport & Visa Photo Maker",
        hint: "NADRA, FPSC, US Visa + A4 grid",
      },
      {
        href: "/tools/cnic-print",
        label: "CNIC Front/Back A4 Print",
        hint: "Exact 85.6 × 54 mm at 300 DPI",
      },
      {
        href: "/tools/image-compressor",
        label: "Exact-KB Photo Compressor",
        hint: "Fit 15 KB, 20 KB, 50 KB portal caps",
      },
      {
        href: "/tools/signature-maker",
        label: "Signature Cleaner & Resizer",
        hint: "White or transparent PNG < 20 KB",
      },
    ],
  },
  {
    id: "pdf",
    title: "PDF",
    subtitle: "Edit, sign, shrink under 1 MB, merge or split",
    Icon: FileText,
    tools: [
      {
        href: "/tools/pdf-editor",
        label: "Edit & Sign PDF",
        hint: "Text, signatures, whiteout & rotate",
      },
      {
        href: "/tools/pdf-compressor",
        label: "Shrink PDF Under 1 MB",
        hint: "For HEC, scholarships & job uploads",
      },
      {
        href: "/tools/pdf-tools",
        label: "Merge, Split & Images to PDF",
        hint: "Combine PDFs or extract odd/even pages",
      },
      {
        href: "/tools/watermark-qr",
        label: "Watermark PDF & WhatsApp QR",
        hint: "Protect ID scans with custom stamp",
      },
    ],
  },
  {
    id: "finance",
    title: "Tax & Bills",
    subtitle: "FBR salary/freelancer tax, LESCO/KE bill, Zakat",
    Icon: Calculator,
    tools: [
      {
        href: "/tools/tax-calculator",
        label: "FBR Salary & Freelancer Tax",
        hint: "Monthly slabs + 0.25% PSEB vs 1%",
      },
      {
        href: "/tools/electricity-bill",
        label: "Electricity Bill Estimator",
        hint: "Protected vs unprotected slabs + GST",
      },
      {
        href: "/tools/finance-calculators",
        label: "Zakat, PTA Duty & Loan EMI",
        hint: "Gold/Silver Nisab, PTA tiers & EMI",
      },
    ],
  },
  {
    id: "convert",
    title: "Convert",
    subtitle: "PDF ↔ Word (.docx), PDF to JPG, WebP/PNG",
    Icon: RefreshCw,
    tools: [
      {
        href: "/tools/document-converter",
        label: "PDF to Word (.docx) & JPG",
        hint: "Editable or scanned .docx without upload",
      },
      {
        href: "/tools/document-converter",
        label: "Word (.docx) to PDF & Text",
        hint: "Preserve headings, lists & tables",
      },
      {
        href: "/tools/pdf-tools",
        label: "Photos to Single A4 PDF",
        hint: "Combine phone camera scans into PDF",
      },
    ],
  },
];

export function TaskChooser() {
  const [selected, setSelected] = useState<TaskKey>("photo");
  const activeTask =
    TASK_CHOICES.find((t) => t.id === selected) ?? TASK_CHOICES[0]!;

  return (
    <div className="mt-6">
      <p className="text-sm font-bold text-[var(--text-primary)]">
        What do you need to do today?
      </p>

      <div
        role="tablist"
        aria-label="What do you need to do today?"
        className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {TASK_CHOICES.map(({ id, title, subtitle, Icon }) => {
          const isSelected = id === selected;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelected(id)}
              className={`flex min-h-20 flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                isSelected
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                  isSelected
                    ? "bg-[var(--accent-warm)] text-[#1B1F1D]"
                    : "bg-[var(--bg-surface)] text-[var(--accent-link)]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="mt-2.5">
                <div className="text-sm font-bold leading-tight">{title}</div>
                <div
                  className={`mt-0.5 text-xs leading-snug ${
                    isSelected ? "text-white/90" : "text-[var(--text-secondary)]"
                  }`}
                >
                  {subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-label={`${activeTask.title} matching tools`}
        className="mt-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {activeTask.tools.map((item) => (
            <Link
              key={`${activeTask.id}-${item.label}`}
              href={item.href}
              prefetch={false}
              className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 transition-colors duration-150 hover:border-[var(--accent-primary)]"
            >
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-link)]">
                  {item.label}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {item.hint}
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--accent-link)]"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

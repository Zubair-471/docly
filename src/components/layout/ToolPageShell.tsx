import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export interface ToolFaqItem {
  question: string;
  answer: string;
}

interface ToolPageShellProps {
  toolId: string;
  title: string;
  subtitle: string;
  badge: string;
  children: ReactNode;
  guidePoints: readonly string[];
  faqs: readonly ToolFaqItem[];
}

export function ToolPageShell({
  toolId,
  title,
  subtitle,
  badge,
  children,
  guidePoints,
  faqs,
}: ToolPageShellProps) {
  const currentTool = TOOLS_REGISTRY.find((t) => t.id === toolId);
  const currentCategory = currentTool?.category ?? "photo-pdf";
  const sameCategory = TOOLS_REGISTRY.filter(
    (t) => t.id !== toolId && t.category === currentCategory,
  );
  const others = TOOLS_REGISTRY.filter(
    (t) => t.id !== toolId && t.category !== currentCategory,
  );
  const relatedTools = [...sameCategory, ...others].slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="bento-card studio-grid-bg mb-6 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All Tools
            </Link>
            <span className="text-[var(--text-secondary)]" aria-hidden="true">
              /
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {currentTool?.shortTitle ?? title}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-soft-text)]">
              {badge}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
              <ShieldCheck
                className="h-3 w-3 text-[var(--accent-primary)]"
                aria-hidden="true"
              />
              100% Local
            </span>
          </div>
        </div>

        <h1 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {subtitle}
        </p>
      </div>

      <div>{children}</div>

      <AdSlot
        slotId={`${toolId}-below-tool`}
        format="horizontal"
        className="mt-6"
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-label="Key details"
          className="bento-card rounded-2xl p-5 sm:p-6"
        >
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            How It Works &amp; Specifications
          </h2>
          <ol className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {guidePoints.map((point, idx) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="font-mono mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent-soft-text)] tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-label="Frequently asked questions"
          className="bento-card rounded-2xl p-5 sm:p-6"
        >
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Common Questions
          </h2>
          <div className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
            {faqs.map((faq, idx) => (
              <details
                key={faq.question}
                open={idx === 0}
                className="group py-2.5 first:pt-1 last:pb-0"
              >
                <summary className="flex list-none items-center justify-between gap-2 font-semibold text-[var(--text-primary)] marker:hidden">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section aria-label="Related utilities" className="mt-8">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          More FixMyDocs Utilities
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {relatedTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="bento-card group flex flex-col justify-between rounded-xl p-4 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {tool.shortTitle}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {tool.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

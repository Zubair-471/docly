import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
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
  const currentCategory =
    TOOLS_REGISTRY.find((t) => t.id === toolId)?.category ?? "photo-pdf";
  const sameCategory = TOOLS_REGISTRY.filter(
    (t) => t.id !== toolId && t.category === currentCategory,
  );
  const others = TOOLS_REGISTRY.filter(
    (t) => t.id !== toolId && t.category !== currentCategory,
  );
  const relatedTools = [...sameCategory, ...others].slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Tools
          </Link>
          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            {badge} · Local in Browser
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {subtitle}
        </p>
      </div>

      <div>{children}</div>

      <AdSlot slotId={`${toolId}-below-tool`} format="horizontal" className="mt-6" />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section
          aria-label="Key details"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
        >
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Specifications &amp; Notes
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {guidePoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Frequently asked questions"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
        >
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Common Questions
          </h2>
          <dl className="mt-3 space-y-3 text-xs">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-semibold text-[var(--text-primary)]">
                  {faq.question}
                </dt>
                <dd className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-label="Related utilities" className="mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Related Utilities
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {relatedTools.map((tool) => (
            <Link
              key={tool.id}
              href={tool.href}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 transition-colors hover:border-[var(--accent-primary)]"
            >
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {tool.shortTitle}
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                {tool.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

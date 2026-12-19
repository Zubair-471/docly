import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Newspaper } from "lucide-react";
import { WhatsAppChannelCta } from "@/components/monetization/WhatsAppChannelCta";
import { absoluteUrl, BRAND } from "@/lib/brand";
import { getAllUpdates } from "@/lib/updates";

export const metadata: Metadata = {
  title: "Updates & Seasonal Alerts",
  description:
    "Latest Docly tool updates, Pakistan Federal Budget tax slab notices, and admission or job form checklists.",
  alternates: { canonical: absoluteUrl("/updates") },
  openGraph: {
    title: `Updates & Seasonal Alerts | ${BRAND.name}`,
    description: "Budget changes, admission tips, and new browser-local tools.",
    url: absoluteUrl("/updates"),
    type: "website",
  },
};

function renderInlineMarkdown(text: string) {
  const cleaned = text.replace(/\*\*/g, "");
  const parts = cleaned.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    const [, label, href] = m;
    if (href!.startsWith("/")) {
      return (
        <Link key={i} href={href!} className="font-semibold text-[var(--accent-link)] hover:underline">
          {label}
        </Link>
      );
    }
    return (
      <a key={i} href={href!} target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent-link)] hover:underline">
        {label}
      </a>
    );
  });
}

export default function UpdatesPage() {
  const updates = getAllUpdates();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[var(--text-secondary)]">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-[var(--accent-link)]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-[var(--text-primary)]">
            Updates
          </li>
        </ol>
      </nav>

      <header className="space-y-2">
        <span className="font-mono inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--accent-link)]">
          <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
          Seasonal Content Hub
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          {BRAND.name} Updates &amp; Alerts
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Dated notices covering Pakistan budget tax slab updates, job and university admission form checklists, and new local tools.
        </p>
      </header>

      <div className="mt-8 space-y-5">
        {updates.map((entry) => (
          <article
            key={entry.slug}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-semibold text-[var(--accent-soft-text)]">
                {entry.category}
              </span>
              {entry.date && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  {entry.date}
                </span>
              )}
            </div>
            <h2 className="mt-2.5 text-lg font-bold text-[var(--text-primary)]">
              {entry.title}
            </h2>
            {entry.summary && (
              <p className="mt-1.5 text-sm font-medium text-[var(--text-secondary)]">
                {entry.summary}
              </p>
            )}
            <div className="mt-3 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {entry.body.split(/\r?\n\r?\n/).map((block, idx) => {
                const lines = block.split(/\r?\n/);
                if (lines.every((l) => l.trim().startsWith("- "))) {
                  return (
                    <ul key={idx} className="list-inside list-disc space-y-1">
                      {lines.map((line, li) => (
                        <li key={li}>{renderInlineMarkdown(line.replace(/^- /, ""))}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={idx}>{renderInlineMarkdown(block)}</p>;
              })}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-8">
        <WhatsAppChannelCta />
      </div>
    </main>
  );
}

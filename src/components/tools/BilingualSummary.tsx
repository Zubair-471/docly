"use client";

import { useState } from "react";
import type { BilingualGuideContent } from "@/lib/seo";

type LangView = "all" | "roman" | "urdu";

export function BilingualSummary({
  guide,
}: {
  guide: BilingualGuideContent;
}) {
  const [view, setView] = useState<LangView>("all");

  return (
    <section
      aria-label="Roman Urdu and Urdu guide"
      className="studio-card mt-8 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Roman Urdu &amp; Urdu Summary
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Quick local guide for Pakistani students, job applicants, and office users
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Language focus"
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            const order: LangView[] = ["all", "roman", "urdu"];
            const idx = order.indexOf(view);
            const nextIdx =
              e.key === "ArrowRight"
                ? (idx + 1) % order.length
                : (idx - 1 + order.length) % order.length;
            setView(order[nextIdx]!);
            const buttons =
              e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
            buttons[nextIdx]?.focus();
          }}
          className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1"
        >
          {(
            [
              { id: "all", label: "Both" },
              { id: "roman", label: "Roman Urdu" },
              { id: "urdu", label: "اردو" },
            ] satisfies { id: LangView; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={view === t.id}
              tabIndex={view === t.id ? 0 : -1}
              onClick={() => setView(t.id)}
              className={`min-h-11 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                view === t.id
                  ? "bg-[var(--accent-primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div
          className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 p-4 ${
            view === "urdu" ? "hidden md:block md:opacity-60" : ""
          }`}
        >
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            {guide.romanUrduHeading}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {guide.romanUrduBody}
          </p>
        </div>

        <div
          dir="rtl"
          lang="ur"
          className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 p-4 text-right ${
            view === "roman" ? "hidden md:block md:opacity-60" : ""
          }`}
        >
          <h3 className="font-urdu text-base font-bold text-[var(--text-primary)]">
            {guide.urduHeading}
          </h3>
          <p className="font-urdu mt-1 text-sm text-[var(--text-secondary)]">
            {guide.urduBody}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {guide.keywords.map((kw) => (
          <span
            key={kw}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
          >
            {kw}
          </span>
        ))}
      </div>
    </section>
  );
}

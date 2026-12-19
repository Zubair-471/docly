import { ExternalLink } from "lucide-react";
import { getAffiliatesForGuide } from "@/lib/affiliates";

interface AffiliateBoxProps {
  guideSlug: string;
}

/**
 * Renders clearly disclosed affiliate recommendations on approved guides only.
 * Returns null when no valid https:// affiliate URL is configured.
 */
export function AffiliateBox({ guideSlug }: AffiliateBoxProps) {
  const items = getAffiliatesForGuide(guideSlug);
  if (items.length === 0) return null;

  return (
    <aside
      aria-label="Affiliate recommendations"
      className="studio-panel rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
          Recommended Resources
        </h2>
        <span className="rounded-md bg-[var(--accent-warm-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-warm-text)]">
          Affiliate link
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <a
              href={item.url}
              target="_blank"
              rel="sponsored noopener"
              className="inline-flex min-h-8 items-center gap-1.5 text-sm font-bold text-[var(--accent-link)] hover:underline"
            >
              <span>{item.title}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {item.description}
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
              {item.disclosure}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}

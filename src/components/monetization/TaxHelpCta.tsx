"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

interface TaxHelpCtaProps {
  taxYear?: string;
  salaryBand?: string;
  className?: string;
}

const WHATSAPP_DIGITS_RE = /^\d{8,15}$/;

function getConfiguredWhatsAppNumber(): string {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(
    /[^\d]/g,
    "",
  );
  return WHATSAPP_DIGITS_RE.test(digits) ? digits : "";
}

/**
 * Env-gated WhatsApp tax-help CTA.
 * Hidden automatically when NEXT_PUBLIC_WHATSAPP_NUMBER is missing or invalid.
 * Default message contains zero personal data; tax year/band are opt-in only.
 */
export function TaxHelpCta({
  taxYear,
  salaryBand,
  className = "",
}: TaxHelpCtaProps) {
  const phone = getConfiguredWhatsAppNumber();
  const [includeContext, setIncludeContext] = useState(false);

  if (!phone) return null;

  const canIncludeContext = Boolean(taxYear || salaryBand);
  const messageParts = [
    "Assalam-o-Alaikum, I found Docly and need help filing my tax return / NTN / PSEB registration.",
  ];
  if (includeContext && canIncludeContext) {
    if (taxYear) messageParts.push(`Tax Year: ${taxYear}`);
    if (salaryBand) messageParts.push(`Approximate Range: ${salaryBand}`);
  }
  const href = `https://wa.me/${phone}?text=${encodeURIComponent(
    messageParts.join("\n"),
  )}`;

  return (
    <aside
      aria-label="Tax filing assistance"
      className={`studio-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Need help filing your return / NTN / PSEB registration?
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Docly is a calculator, not a licensed tax advisor.
          </p>
          {canIncludeContext && (
            <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span>
                Optional: include {taxYear ? `tax year (${taxYear})` : "details"}
                {salaryBand ? ` & band (${salaryBand})` : ""}
              </span>
            </label>
          )}
        </div>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Chat on WhatsApp</span>
        </a>
      </div>
    </aside>
  );
}

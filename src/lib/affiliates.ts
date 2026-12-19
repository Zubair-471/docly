export type AffiliateGroupKey = "payments" | "printing";

export interface AffiliateItem {
  id: string;
  title: string;
  description: string;
  /** Strictly read from env; leave empty until a real affiliate URL is supplied. */
  url: string;
  disclosure: string;
}

function safeHttpsUrl(raw?: string): string {
  const value = (raw ?? "").trim();
  return /^https:\/\/\S+$/i.test(value) ? value : "";
}

/**
 * Central affiliate configuration.
 * TODO: Supply real approved URLs via env vars (or update here once approved).
 * Items with empty URLs are automatically hidden so no broken placeholders render.
 */
export const AFFILIATE_GROUPS: Record<AffiliateGroupKey, readonly AffiliateItem[]> = {
  payments: [
    {
      id: "freelancer-payments",
      title: "International Payment Account for Freelancers",
      description:
        "TODO: Add description for your approved remittance or banking partner.",
      url: safeHttpsUrl(process.env.NEXT_PUBLIC_AFFILIATE_PAYONEER_URL),
      disclosure: "Affiliate link — Docly may earn a commission at no extra cost to you.",
    },
  ],
  printing: [
    {
      id: "home-printer-paper",
      title: "A4 Photo Paper & Inkjet Printer Options",
      description:
        "TODO: Add description for your approved stationery or printer partner.",
      url: safeHttpsUrl(process.env.NEXT_PUBLIC_AFFILIATE_PRINTER_URL),
      disclosure: "Affiliate link — Docly may earn a commission at no extra cost to you.",
    },
  ],
};

/**
 * Relevant guide slugs mapped to affiliate categories.
 * PDF guides are intentionally excluded unless explicitly approved.
 */
export const GUIDE_AFFILIATE_MAP: Partial<Record<string, AffiliateGroupKey>> = {
  "pseb-freelancer-export-tax-025-vs-1-percent": "payments",
  "cnic-front-back-a4-print-size-guide": "printing",
  "nadra-passport-uk-us-schengen-photo-sizes": "printing",
};

export function getAffiliatesForGuide(guideSlug: string): readonly AffiliateItem[] {
  const groupKey = GUIDE_AFFILIATE_MAP[guideSlug];
  if (!groupKey) return [];
  return AFFILIATE_GROUPS[groupKey].filter((item) => item.url.length > 0);
}

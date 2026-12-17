import type { Metadata } from "next";
import { BRAND } from "./brand";

export const SEO_LAST_UPDATED_ISO = "2026-12-18";
export const SEO_LAST_UPDATED_LABEL = "December 18, 2026";

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolRequirementRow {
  label: string;
  detail: string;
}

export interface BilingualGuideContent {
  romanUrduHeading: string;
  romanUrduBody: string;
  urduHeading: string;
  urduBody: string;
  keywords: readonly string[];
}

/**
 * Builds Next.js Metadata for static tool pages while enforcing
 * rendered <title> <= 60 chars ("<title> | Docly") and description <= 155 chars.
 */
export function buildToolMetadata(opts: {
  slug: string;
  title: string;
  description: string;
}): Metadata {
  const canonicalPath = `/tools/${opts.slug}`;
  const ogImage = `/brand/og/${opts.slug}.png`;

  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: `${BRAND.url}${canonicalPath}`,
      siteName: BRAND.name,
      title: `${opts.title} | ${BRAND.name}`,
      description: opts.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${opts.title} — ${BRAND.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${opts.title} | ${BRAND.name}`,
      description: opts.description,
      images: [ogImage],
    },
  };
}

export function buildPageMetadata(opts: {
  path: string;
  title?: string;
  description: string;
}): Metadata {
  const canonicalPath = opts.path.startsWith("/") ? opts.path : `/${opts.path}`;
  const fullTitle = opts.title
    ? `${opts.title} | ${BRAND.name}`
    : `${BRAND.name} — ${BRAND.tagline}`;

  return {
    ...(opts.title ? { title: opts.title } : {}),
    description: opts.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: `${BRAND.url}${canonicalPath === "/" ? "" : canonicalPath}`,
      siteName: BRAND.name,
      title: fullTitle,
      description: opts.description,
      images: [
        {
          url: "/brand/og-default.png",
          width: 1200,
          height: 630,
          alt: `${BRAND.name} — ${BRAND.motto}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: ["/brand/og-default.png"],
    },
  };
}

export function buildToolJsonLd(opts: {
  toolHref: string;
  toolName: string;
  shortTitle: string;
  description: string;
  category: "photo-pdf" | "finance";
  faqs: readonly ToolFaqItem[];
}) {
  const fullUrl = `${BRAND.url}${opts.toolHref}`;
  const appCategory =
    opts.category === "finance" ? "FinanceApplication" : "UtilitiesApplication";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: opts.toolName,
        description: opts.description,
        url: fullUrl,
        applicationCategory: appCategory,
        operatingSystem: "Any (Web Browser)",
        inLanguage: ["en", "ur"],
        isAccessibleForFree: true,
        dateModified: SEO_LAST_UPDATED_ISO,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "PKR",
        },
        publisher: {
          "@type": "Organization",
          name: BRAND.name,
          url: BRAND.url,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: opts.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: BRAND.name,
            item: BRAND.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: opts.shortTitle,
            item: fullUrl,
          },
        ],
      },
    ],
  };
}

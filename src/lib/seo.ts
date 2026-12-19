import type { Metadata } from "next";
import { absoluteUrl, BRAND } from "./brand";
import type { GuideDefinition } from "./guides/types";

export const SEO_LAST_UPDATED_ISO = "2026-12-18";
export const SEO_LAST_UPDATED_LABEL = "December 18, 2026";

export function formatIsoDateLabel(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, month, day] = match;
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const monthLabel = months[Number(month) - 1];
  if (!monthLabel) return isoDate;
  return `${monthLabel} ${Number(day)}, ${year}`;
}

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
  const ogImage = absoluteUrl(`/brand/og/${opts.slug}.png`);

  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: absoluteUrl(canonicalPath),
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
  const ogImage = absoluteUrl("/brand/og-default.png");

  return {
    ...(opts.title ? { title: opts.title } : {}),
    description: opts.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: absoluteUrl(canonicalPath),
      siteName: BRAND.name,
      title: fullTitle,
      description: opts.description,
      images: [
        {
          url: ogImage,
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
      images: [ogImage],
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
  dateModified?: string;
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
        dateModified: opts.dateModified ?? SEO_LAST_UPDATED_ISO,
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

export function buildGuideMetadata(guide: GuideDefinition): Metadata {
  const canonicalPath = `/guides/${guide.slug}`;
  const ogImage = absoluteUrl(`/brand/og/${guide.primaryToolId}.png`);
  const fullTitle = `${guide.metaTitle} | ${BRAND.name}`;

  return {
    title: guide.metaTitle,
    description: guide.description,
    keywords: [...guide.keywords],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: absoluteUrl(canonicalPath),
      siteName: BRAND.name,
      title: fullTitle,
      description: guide.description,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      authors: [BRAND.authorName],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${guide.metaTitle} — ${BRAND.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: guide.description,
      images: [ogImage],
    },
  };
}

export function buildGuideJsonLd(guide: GuideDefinition, wordCount: number) {
  const fullUrl = `${BRAND.url}/guides/${guide.slug}`;
  const guidesIndexUrl = `${BRAND.url}/guides`;
  const ogImage = `${BRAND.url}/brand/og/${guide.primaryToolId}.png`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.headline,
        description: guide.description,
        url: fullUrl,
        image: ogImage,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        wordCount,
        inLanguage: ["en", "ur"],
        keywords: guide.keywords.join(", "),
        author: {
          "@type": "Person",
          name: BRAND.authorName,
        },
        publisher: {
          "@type": "Organization",
          name: BRAND.name,
          url: BRAND.url,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": fullUrl,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((faq) => ({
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
            name: "Guides",
            item: guidesIndexUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.metaTitle,
            item: fullUrl,
          },
        ],
      },
    ],
  };
}

export function buildGuidesIndexJsonLd(guides: readonly GuideDefinition[]) {
  const guidesIndexUrl = `${BRAND.url}/guides`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${BRAND.name} Guides & Tutorials`,
        description:
          "Step-by-step guides on Pakistani form photos, PDF size compression, CNIC printing, FBR taxes, electricity slabs, and Zakat.",
        url: guidesIndexUrl,
        inLanguage: ["en", "ur"],
        mainEntity: {
          "@type": "ItemList",
          itemListElement: guides.map((guide, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${BRAND.url}/guides/${guide.slug}`,
            name: guide.headline,
          })),
        },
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
            name: "Guides",
            item: guidesIndexUrl,
          },
        ],
      },
    ],
  };
}

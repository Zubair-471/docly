import { FINANCE_GUIDES } from "./finance-guides";
import { PDF_CONVERTER_GUIDES } from "./pdf-converter-guides";
import { PHOTOS_FORMS_GUIDES } from "./photos-forms-guides";
import type { GuideDefinition } from "./types";

export type {
  GuideCategory,
  GuideDefinition,
  GuideFaqItem,
  GuideSection,
  GuideUrduTip,
} from "./types";

export const GUIDES_REGISTRY: readonly GuideDefinition[] = [
  ...PHOTOS_FORMS_GUIDES,
  ...PDF_CONVERTER_GUIDES,
  ...FINANCE_GUIDES,
];

function countTextWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Counts editorial words across the guide body (headline, intro, takeaways,
 * sections, tips, Roman Urdu tip, and FAQs).
 */
export function countGuideWords(guide: GuideDefinition): number {
  const parts: string[] = [
    guide.headline,
    ...guide.intro,
    ...guide.quickTakeaways,
    guide.urduTip.romanUrdu,
  ];

  for (const section of guide.sections) {
    parts.push(section.heading, ...section.paragraphs);
    if (section.bullets) parts.push(...section.bullets);
    if (section.tip) parts.push(section.tip);
  }

  for (const faq of guide.faqs) {
    parts.push(faq.question, faq.answer);
  }

  return parts.reduce((sum, block) => sum + countTextWords(block), 0);
}

export function getGuideReadingMinutes(guide: GuideDefinition): number {
  return Math.max(4, Math.ceil(countGuideWords(guide) / 200));
}

export function getGuideBySlug(slug: string): GuideDefinition | undefined {
  return GUIDES_REGISTRY.find((guide) => guide.slug === slug);
}

export function getGuidesForTool(toolId: string): readonly GuideDefinition[] {
  const primary = GUIDES_REGISTRY.filter((g) => g.primaryToolId === toolId);
  const secondary = GUIDES_REGISTRY.filter(
    (g) => g.primaryToolId !== toolId && g.relatedToolIds.includes(toolId),
  );
  return [...primary, ...secondary];
}

export function getRelatedGuides(
  guide: GuideDefinition,
): readonly GuideDefinition[] {
  const bySlug = guide.relatedGuideSlugs
    .map((slug) => getGuideBySlug(slug))
    .filter((item): item is GuideDefinition => Boolean(item));
  if (bySlug.length >= 3) return bySlug.slice(0, 3);

  const fallback = GUIDES_REGISTRY.filter(
    (g) =>
      g.slug !== guide.slug && !bySlug.some((existing) => existing.slug === g.slug),
  );
  return [...bySlug, ...fallback].slice(0, 3);
}

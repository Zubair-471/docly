export type GuideCategory = "photos-forms" | "pdf-converters" | "finance";

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
  tip?: string;
}

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface GuideUrduTip {
  heading: string;
  romanUrdu: string;
  urdu: string;
}

export interface GuideDefinition {
  slug: string;
  metaTitle: string;
  headline: string;
  description: string;
  category: GuideCategory;
  categoryLabel: string;
  publishedAt: string;
  updatedAt: string;
  primaryToolId: string;
  relatedToolIds: readonly string[];
  relatedGuideSlugs: readonly string[];
  keywords: readonly string[];
  quickTakeaways: readonly string[];
  intro: readonly string[];
  sections: readonly GuideSection[];
  urduTip: GuideUrduTip;
  faqs: readonly GuideFaqItem[];
}

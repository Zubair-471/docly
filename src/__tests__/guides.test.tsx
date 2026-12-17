import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  GuideDirectory,
  type GuideCardSummary,
} from "@/components/guides/GuideDirectory";
import { BRAND } from "@/lib/brand";
import {
  countGuideWords,
  getGuideBySlug,
  getGuideReadingMinutes,
  getGuidesForTool,
  getRelatedGuides,
  GUIDES_REGISTRY,
} from "@/lib/guides";
import {
  buildGuideJsonLd,
  buildGuideMetadata,
  buildGuidesIndexJsonLd,
} from "@/lib/seo";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

describe("Phase 4 Guides Registry & Content Standards", () => {
  it("contains exactly 15 unique guides", () => {
    expect(GUIDES_REGISTRY).toHaveLength(15);
    const slugs = new Set(GUIDES_REGISTRY.map((g) => g.slug));
    expect(slugs.size).toBe(15);
  });

  it("ensures every guide has at least 800 words of original content", () => {
    const shortGuides = GUIDES_REGISTRY.map((guide) => ({
      slug: guide.slug,
      words: countGuideWords(guide),
    })).filter((entry) => entry.words < 800);

    expect(
      shortGuides,
      `Guides under 800 words: ${JSON.stringify(shortGuides)}`,
    ).toEqual([]);
  });

  it("enforces SEO title (<= 60 chars with suffix) and description (<= 155 chars)", () => {
    for (const guide of GUIDES_REGISTRY) {
      const renderedTitle = `${guide.metaTitle} | ${BRAND.name}`;
      expect(
        renderedTitle.length,
        `Guide "${guide.slug}" title "${renderedTitle}" is ${renderedTitle.length} chars`,
      ).toBeLessThanOrEqual(60);
      expect(
        guide.description.length,
        `Guide "${guide.slug}" description is ${guide.description.length} chars`,
      ).toBeLessThanOrEqual(155);
    }
  });

  it("links every guide to valid tools and covers all 12 tools", () => {
    const validToolIds = new Set(TOOLS_REGISTRY.map((t) => t.id));
    for (const guide of GUIDES_REGISTRY) {
      expect(validToolIds.has(guide.primaryToolId)).toBe(true);
      for (const relId of guide.relatedToolIds) {
        expect(validToolIds.has(relId)).toBe(true);
      }
      for (const relSlug of guide.relatedGuideSlugs) {
        expect(getGuideBySlug(relSlug)).toBeDefined();
      }
      expect(getRelatedGuides(guide)).toHaveLength(3);
    }

    for (const tool of TOOLS_REGISTRY) {
      expect(
        getGuidesForTool(tool.id).length,
        `Tool "${tool.id}" has no linked guides`,
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it("generates valid metadata, OG image reference, and Article JSON-LD", () => {
    const guide = GUIDES_REGISTRY[0]!;
    const words = countGuideWords(guide);
    const meta = buildGuideMetadata(guide);
    expect(meta.alternates?.canonical).toBe(`/guides/${guide.slug}`);
    expect(
      existsSync(
        resolve(process.cwd(), "public", "brand", "og", `${guide.primaryToolId}.png`),
      ),
    ).toBe(true);

    const graph = buildGuideJsonLd(guide, words);
    expect(graph["@graph"]).toHaveLength(3);
    const articleNode = graph["@graph"][0] as Record<string, unknown>;
    expect(articleNode["@type"]).toBe("Article");
    expect(articleNode.wordCount).toBe(words);

    const indexGraph = buildGuidesIndexJsonLd(GUIDES_REGISTRY);
    const collectionNode = indexGraph["@graph"][0] as Record<string, unknown>;
    expect(collectionNode["@type"]).toBe("CollectionPage");
  });
});

describe("GuideDirectory interactive filtering", () => {
  it("filters 15 guides by category and search keyword", async () => {
    const user = userEvent.setup();
    const summaries: GuideCardSummary[] = GUIDES_REGISTRY.map((guide) => ({
      slug: guide.slug,
      headline: guide.headline,
      description: guide.description,
      category: guide.category,
      categoryLabel: guide.categoryLabel,
      primaryToolId: guide.primaryToolId,
      readingMinutes: getGuideReadingMinutes(guide),
      wordCount: countGuideWords(guide),
      keywords: guide.keywords,
    }));

    render(<GuideDirectory guides={summaries} />);

    expect(screen.getAllByRole("article")).toHaveLength(15);

    await user.click(screen.getByRole("button", { name: /Pakistan Finance/i }));
    expect(screen.getAllByRole("article")).toHaveLength(5);

    await user.type(screen.getByLabelText("Search guides"), "Nisab");
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByText(/How to Calculate Zakat in Pakistan/i),
    ).toBeInTheDocument();
  });
});

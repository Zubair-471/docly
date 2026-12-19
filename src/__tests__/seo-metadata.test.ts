import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { absoluteUrl, BRAND } from "@/lib/brand";
import {
  buildPageMetadata,
  buildToolJsonLd,
  buildToolMetadata,
  SEO_LAST_UPDATED_ISO,
} from "@/lib/seo";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

describe("Phase 3 SEO helpers and assets", () => {
  it("keeps the brand description under 155 characters for homepage fallback", () => {
    expect(BRAND.description.length).toBeLessThanOrEqual(155);
  });

  it("builds tool metadata with canonical path and dedicated 1200x630 OG image", () => {
    const meta = buildToolMetadata({
      slug: "cnic-print",
      title: "CNIC Copy A4 Print Online (Front & Back)",
      description:
        "Print CNIC front and back on one A4 page at exact 85.6 × 54 mm (300 DPI) size with optional watermark.",
    });

    expect(meta.alternates?.canonical).toBe("/tools/cnic-print");
    expect(`${meta.title} | ${BRAND.name}`.length).toBeLessThanOrEqual(60);
    expect(String(meta.description).length).toBeLessThanOrEqual(155);
    expect(meta.openGraph?.images).toEqual([
      {
        url: absoluteUrl("/brand/og/cnic-print.png"),
        width: 1200,
        height: 630,
        alt: `CNIC Copy A4 Print Online (Front & Back) — ${BRAND.name}`,
      },
    ]);
    expect(meta.twitter?.images).toEqual([
      absoluteUrl("/brand/og/cnic-print.png"),
    ]);
  });

  it("builds static page metadata with clean canonicals", () => {
    const home = buildPageMetadata({
      path: "/",
      description: BRAND.description,
    });
    expect(home.alternates?.canonical).toBe("/");
    expect(home.title).toBeUndefined();

    const about = buildPageMetadata({
      path: "/about",
      title: `About ${BRAND.name}`,
      description: "About page test description under 155 characters.",
    });
    expect(about.alternates?.canonical).toBe("/about");
    expect(about.title).toBe(`About ${BRAND.name}`);
  });

  it("emits SoftwareApplication, FAQPage, and BreadcrumbList JSON-LD graph", () => {
    const graph = buildToolJsonLd({
      toolHref: "/tools/tax-calculator",
      toolName: "Pakistan Salary & Freelancer Tax Calculator",
      shortTitle: "PK Tax Calculator",
      description: "FBR salary tax estimator",
      category: "finance",
      faqs: [
        { question: "Q1?", answer: "A1." },
        { question: "Q2?", answer: "A2." },
      ],
    });

    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(3);

    const appNode = graph["@graph"][0] as Record<string, unknown>;
    const faqNode = graph["@graph"][1] as Record<string, unknown>;
    const crumbNode = graph["@graph"][2] as Record<string, unknown>;

    expect(appNode["@type"]).toBe("SoftwareApplication");
    expect(appNode.applicationCategory).toBe("FinanceApplication");
    expect(appNode.dateModified).toBe(SEO_LAST_UPDATED_ISO);

    expect(faqNode["@type"]).toBe("FAQPage");
    expect(Array.isArray(faqNode.mainEntity)).toBe(true);
    expect((faqNode.mainEntity as unknown[]).length).toBe(2);

    expect(crumbNode["@type"]).toBe("BreadcrumbList");
    expect(Array.isArray(crumbNode.itemListElement)).toBe(true);
    expect((crumbNode.itemListElement as unknown[]).length).toBe(2);
  });

  it("has a generated OG card asset in public/brand/og for every registered tool", () => {
    expect(TOOLS_REGISTRY.length).toBeGreaterThanOrEqual(12);
    for (const tool of TOOLS_REGISTRY) {
      const ogFile = resolve(process.cwd(), "public", "brand", "og", `${tool.id}.png`);
      expect(existsSync(ogFile), `Missing OG image for ${tool.id}`).toBe(true);
    }
  });
});

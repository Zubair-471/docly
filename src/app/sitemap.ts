import type { MetadataRoute } from "next";
import { GUIDES_REGISTRY } from "@/lib/guides";
import { SALARY_PAGES } from "@/lib/salary-pages";
import { SEO_LAST_UPDATED_ISO } from "@/lib/seo";
import { SITE_CONFIG, TOOLS_REGISTRY } from "@/lib/tools-registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url;
  const staticPages = [
    "",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/guides",
    "/tax",
    "/updates",
  ].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: SEO_LAST_UPDATED_ISO,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : path === "/guides" || path === "/tax" ? 0.85 : 0.6,
    }),
  );

  const toolPages = TOOLS_REGISTRY.map((tool) => ({
    url: `${base}${tool.href}`,
    lastModified: tool.lastUpdated,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const guidePages = GUIDES_REGISTRY.map((guide) => ({
    url: `${base}/guides/${guide.slug}`,
    lastModified: guide.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const salaryPages = SALARY_PAGES.filter((p) => !p.noindex).map((entry) => ({
    url: `${base}/tax/${entry.slug}`,
    lastModified: SEO_LAST_UPDATED_ISO,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [...staticPages, ...toolPages, ...guidePages, ...salaryPages];
}

import type { MetadataRoute } from "next";
import { SITE_CONFIG, TOOLS_REGISTRY } from "@/lib/tools-registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url;
  const staticPages = ["", "/about", "/privacy", "/disclaimer"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.6,
  }));

  const toolPages = TOOLS_REGISTRY.map((tool) => ({
    url: `${base}${tool.href}`,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticPages, ...toolPages];
}

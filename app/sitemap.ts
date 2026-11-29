import type { MetadataRoute } from "next";
import { mcps } from "../components/directory";
import { SITE_URL } from "../components/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/connect`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/build`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/submit`, changeFrequency: "weekly", priority: 0.7 },
  ];

  const listingPages: MetadataRoute.Sitemap = mcps.map((mcp) => ({
    url: `${SITE_URL}/mcp/${mcp.id}`,
    changeFrequency: "weekly",
    priority: 0.8,
    ...(mcp.addedAt ? { lastModified: mcp.addedAt } : {}),
  }));

  return [...staticPages, ...listingPages];
}

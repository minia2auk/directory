import type { MetadataRoute } from "next";
import { mcps } from "@/lib/directory";
import { mcpPath } from "@/lib/format";
import { GUIDE_SLUGS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    ...GUIDE_SLUGS.map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...mcps.map((mcp) => ({
      url: `${SITE_URL}${mcpPath(mcp.id)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      lastModified: mcp.addedAt,
    })),
  ];
}

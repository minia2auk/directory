import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Everything is open to every crawler, AI search crawlers and chat fetchers
// included, so no agent needs a rule of its own.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

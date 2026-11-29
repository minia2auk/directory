import type { Metadata } from "next";
import { SITE_NAME } from "./site";

/**
 * Metadata for one page: title, description, canonical URL, the Markdown
 * alternate and the share-card fields.
 *
 * Next replaces `openGraph` and `twitter` as whole objects, so a page that
 * sets only a title would inherit the layout's share title and URL. Building
 * every page's metadata here keeps each page's share card its own.
 */
export function pageMetadata({
  path,
  title,
  description,
}: {
  /** The page's path, such as "/" or "/connect". */
  path: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
      types: { "text/markdown": path === "/" ? "/index.md" : `${path}.md` },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

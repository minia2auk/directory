import type { FaqItem } from "./content/types";
import { mcpPath, priceBounds, type Mcp } from "./format";
import { GITHUB, SITE_NAME, SITE_URL } from "./site";

/** schema.org structured data, rendered with <JsonLd>. */

type Schema = Record<string, unknown>;

const context = "https://schema.org";
const organizationId = `${SITE_URL}/#organization`;

export function siteSchema(description: string): Schema[] {
  return [
    {
      "@context": context,
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description,
      publisher: { "@id": organizationId },
    },
    {
      "@context": context,
      "@type": "Organization",
      "@id": organizationId,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/apple-icon`,
      sameAs: [GITHUB.org],
    },
  ];
}

export function listingIndexSchema(mcps: Mcp[]): Schema {
  return {
    "@context": context,
    "@type": "ItemList",
    name: "Paid MCP servers",
    numberOfItems: mcps.length,
    itemListElement: mcps.map((mcp, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: mcp.name,
      url: `${SITE_URL}${mcpPath(mcp.id)}`,
    })),
  };
}

export function faqSchema(items: FaqItem[]): Schema {
  return {
    "@context": context,
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function listingSchema(mcp: Mcp): Schema[] {
  const url = `${SITE_URL}${mcpPath(mcp.id)}`;
  const { low, high } = priceBounds(mcp.tools);
  return [
    {
      "@context": context,
      "@type": "SoftwareApplication",
      name: mcp.name,
      description: mcp.description,
      url,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      author: { "@type": "Organization", name: mcp.author },
      codeRepository: mcp.github,
      keywords: mcp.tags.join(", "),
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "USD",
        lowPrice: low,
        highPrice: high,
        offerCount: mcp.tools.length,
      },
    },
    {
      "@context": context,
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Directory", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: mcp.name, item: url },
      ],
    },
  ];
}

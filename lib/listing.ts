import type { Mcp } from "./format";
import { slugify, validateListing } from "./listing-rules.mjs";

/** What the listing builder on /submit asks for. */
export type ListingForm = {
  name: string;
  author: string;
  tagline: string;
  endpoint: string;
  github: string;
  tool: string;
  price: string;
  tags: string;
  chains: string[];
};

export const exampleForm: ListingForm = {
  name: "Your MCP Name",
  author: "your-team-or-handle",
  tagline: "One-line value proposition",
  endpoint: "https://your-mcp.example.com",
  github: "https://github.com/your-org/your-repo",
  tool: "your_tool",
  price: "0.01",
  tags: "your-tag",
  chains: ["base"],
};

const FALLBACK_ID = "your-mcp-id";

/** The directory.json entry for a filled-in form. `addedAt` is YYYY-MM-DD. */
export function draftListing(form: ListingForm, addedAt: string): Mcp {
  const price = Number(form.price);
  return {
    id: slugify(form.name) || FALLBACK_ID,
    name: form.name,
    tagline: form.tagline,
    description: "What your paid MCP does.",
    author: form.author,
    github: form.github,
    endpoint: form.endpoint,
    listingType: "live",
    trialSupported: false,
    chains: form.chains,
    tools: [
      {
        name: form.tool,
        description: "What it does",
        priceUsdt:
          form.price.trim() !== "" && Number.isFinite(price) ? price : 0,
      },
    ],
    tags: form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    addedAt,
  };
}

/** What CI's validator would reject about a draft, in plain field terms. */
export function draftProblems(
  draft: Mcp,
  chainIds: string[],
  today: string,
): string[] {
  const prefix = "entry";
  return validateListing(draft, chainIds, { prefix, today }).map((problem) =>
    problem.replace(new RegExp(`^${prefix}\\.?`), "").trim(),
  );
}

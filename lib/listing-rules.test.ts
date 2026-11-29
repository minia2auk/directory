import { describe, expect, it } from "vitest";
import chainConfig from "../chains.json";
import data from "../directory.json";
import { draftListing, draftProblems, exampleForm } from "./listing";
import { LIMITS, slugify, validateListing } from "./listing-rules.mjs";

const chainIds = chainConfig.chains.map((chain) => chain.id);
const today = "2026-12-31";
const valid = data.mcps[0];
const problems = (change: Record<string, unknown>) =>
  validateListing({ ...valid, ...change }, chainIds, { prefix: "x", today });

describe("validateListing", () => {
  it("accepts every listing in directory.json", () => {
    for (const mcp of data.mcps) {
      expect(validateListing(mcp, chainIds, { today })).toEqual([]);
    }
  });

  it("rejects what the listing rules forbid", () => {
    expect(problems({ id: "Bad_Id" })[0]).toContain("x.id");
    expect(problems({ endpoint: "http://example.com" })).toEqual([
      "x.endpoint must use https",
    ]);
    expect(problems({ endpoint: "https://example.com/mcp" })[0]).toContain(
      'drop the trailing "/mcp"',
    );
    expect(problems({ tags: ["Developer Tools"] })[0]).toContain(
      "lowercase slugs",
    );
    expect(problems({ chains: ["ethereum"] })[0]).toContain("unsupported");
    expect(problems({ contact: "me@example.com" })[0]).toContain(
      'unsupported field "contact"',
    );
    expect(problems({ addedAt: "2999-01-01" })).toEqual([
      "x.addedAt cannot be in the future",
    ]);
  });

  it("enforces the limits", () => {
    const tool = { name: "t", description: "d", priceUsdt: 0.01 };
    expect(
      problems({ tools: [{ ...tool, priceUsdt: LIMITS.maxPriceUsdt + 1 }] }),
    ).toHaveLength(1);
    expect(problems({ tools: [{ ...tool, priceUsdt: 0 }] })).toHaveLength(1);
    expect(
      problems({ name: "n".repeat(LIMITS.nameMaxLength + 1) }),
    ).toHaveLength(1);
  });

  it("reports every problem, not only the first", () => {
    expect(problems({ id: "Bad_Id", endpoint: "nope" }).length).toBe(2);
  });
});

describe("the listing builder", () => {
  it("starts from an entry that passes the rules", () => {
    const draft = draftListing(exampleForm, today);
    expect(draftProblems(draft, chainIds, today)).toEqual([]);
  });

  it("derives the id from the name", () => {
    expect(slugify("  Acme Weather Tools! ")).toBe("acme-weather-tools");
    expect(
      draftListing({ ...exampleForm, name: "Acme Weather" }, today).id,
    ).toBe("acme-weather");
  });

  it("explains problems in field terms", () => {
    const draft = draftListing(
      { ...exampleForm, endpoint: "http://acme.dev/mcp", price: "abc" },
      today,
    );
    expect(draftProblems(draft, chainIds, today)).toEqual([
      "endpoint must use https",
      'endpoint must be the base URL; clients connect to "<endpoint>/mcp", so drop the trailing "/mcp"',
      "tools[0].priceUsdt must be a positive number (list paid tools only)",
    ]);
  });
});

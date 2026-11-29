import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CAP_SETTINGS } from "./caps";
import { homeFaq } from "./content/home";
import { mcps } from "./directory";
import { llmsFullTxt, llmsTxt, markdownFor, markdownPaths } from "./markdown";
import { GUIDE_SLUGS, SITE_URL } from "./site";

describe("Markdown pages", () => {
  it("exist for the home page, every guide and every listing", () => {
    expect(markdownPaths()).toHaveLength(1 + GUIDE_SLUGS.length + mcps.length);
    for (const slug of markdownPaths()) {
      expect(markdownFor(slug), slug.join("/")).toMatch(/^# .+\n\n> /);
    }
  });

  it("are missing for anything else", () => {
    expect(markdownFor(["nope"])).toBeNull();
    expect(markdownFor(["mcp", "nope"])).toBeNull();
  });

  it("carry the same FAQ as the home page", () => {
    const home = markdownFor([]) ?? "";
    for (const item of homeFaq) {
      expect(home).toContain(`**${item.question}** ${item.answer}`);
    }
  });

  it("list every tool with its price on a listing page", () => {
    const mcp = mcps[0];
    const page = markdownFor(["mcp", mcp.id]) ?? "";
    for (const tool of mcp.tools) {
      expect(page).toContain(`\`${tool.name}\``);
    }
  });
});

describe("llms.txt", () => {
  it("links to the Markdown version of every guide and listing", () => {
    const text = llmsTxt();
    for (const slug of GUIDE_SLUGS) {
      expect(text).toContain(`(${SITE_URL}/${slug}.md)`);
    }
    for (const mcp of mcps) {
      expect(text).toContain(`(${SITE_URL}/mcp/${mcp.id}.md)`);
    }
  });

  it("has the llmstxt.org sections in order", () => {
    const headings = [...llmsTxt().matchAll(/^#+ .+$/gm)].map((m) => m[0]);
    expect(headings[0]).toBe("# PaidMCP");
    expect(headings.at(-1)).toBe("## Optional");
  });

  it("joins every page into llms-full.txt", () => {
    const pages = llmsFullTxt().split("\n---\n\n");
    expect(pages).toHaveLength(markdownPaths().length);
  });
});

describe("the agent skill", () => {
  // SKILL.md is a static file, so it restates the caps. Keep them in step.
  it("states the same spend caps as the site", () => {
    const skill = readFileSync("skills/paidmcp/SKILL.md", "utf8");
    for (const cap of CAP_SETTINGS) {
      const row = skill.split("\n").find((line) => line.includes(cap.key));
      expect(row, cap.key).toContain(`| ${cap.value} `);
    }
  });
});

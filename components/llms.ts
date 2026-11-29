import {
  isLive,
  managedConfig,
  mcps,
  money,
  payLabel,
  type Mcp,
} from "./directory";
import { CAPS, GITHUB, SITE_URL } from "./site";

/** Text for /llms.txt and /llms-full.txt, built from directory.json. */

function listingLine(mcp: Mcp): string {
  return `- [${mcp.name}](${SITE_URL}/mcp/${mcp.id}): ${mcp.tagline}. ${mcp.tools.length} paid tools, pay with ${payLabel(mcp)}.`;
}

export function llmsTxt(): string {
  const live = mcps.filter(isLive);
  const examples = mcps.filter((mcp) => !isLive(mcp));

  return `# PaidMCP

> The open directory of paid MCP servers. Each tool has a price per call in US dollars, and callers pay in stablecoins over x402 (HTTP 402 Payment Required). No signup, no API keys, no subscription.

How a paid call works: the client calls a tool at \`<endpoint>/mcp\`, the server answers 402 with the amount, token and chain, the client attaches a signed payment and retries, and the result comes back.

To pay safely, use \`paidmcp-client\`, a local proxy with spend caps: $${CAPS.perCall} per call, $${CAPS.session} per session and $${CAPS.daily} per day by default, with approval required at $${CAPS.confirmAbove} or more. It starts on the Base Sepolia testnet.

## Data

- [directory.json](${SITE_URL}/directory.json): every listing, tool and price as JSON
- [llms-full.txt](${SITE_URL}/llms-full.txt): every listing as Markdown, with connect configs

## Guides

- [Connect and pay](${SITE_URL}/connect): wallet setup, spend caps, going live
- [Build a paid MCP server](${SITE_URL}/build): the open template, priced tools, deploy
- [Submit a listing](${SITE_URL}/submit): listing rules and what CI checks

## Live servers

${live.map(listingLine).join("\n")}

## Example servers

${examples.map(listingLine).join("\n")}

## Source

- [paidmcp-client](${GITHUB.client}): managed-wallet MCP proxy
- [Server template](${GITHUB.template}): native MCP server that charges per call
- [Directory](${GITHUB.directory}): this site and directory.json
`;
}

function listingSection(mcp: Mcp): string {
  return `## ${mcp.name}

${mcp.description}

- Page: ${SITE_URL}/mcp/${mcp.id}
- Endpoint: ${mcp.endpoint} (MCP at ${mcp.endpoint}/mcp)
- Listing: ${isLive(mcp) ? "live" : "example"}${mcp.trialSupported ? ", free testnet trial" : ""}
- Pay with: ${payLabel(mcp)}
- Author: ${mcp.author}
- Source: ${mcp.github}
- Tags: ${mcp.tags.join(", ")}

| Tool | Price per call (USD) | What it does |
| --- | --- | --- |
${mcp.tools.map((tool) => `| ${tool.name} | ${money(tool.priceUsdt)} | ${tool.description.replace(/\|/g, "\\|")} |`).join("\n")}

Connect with spend caps:

\`\`\`json
${managedConfig(mcp)}
\`\`\`
`;
}

export function llmsFullTxt(): string {
  return `# PaidMCP: all listings

> Every paid MCP server listed on ${SITE_URL}, with per-call prices in US dollars. Prices are set by each server and confirmed in its 402 response before anything is paid.

${mcps.map(listingSection).join("\n")}`;
}

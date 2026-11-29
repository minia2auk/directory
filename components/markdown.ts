import {
  connectCommand,
  formatDate,
  isLive,
  managedConfig,
  mcps,
  money,
  nativeConfig,
  payLabel,
  priceRange,
  stats,
  type Mcp,
} from "./directory";
import { CAPS, GITHUB, SITE_URL } from "./site";

/**
 * Markdown versions of the site's pages, for agents. Each page is served at
 * its own URL plus ".md" (and at the page URL itself when the request asks for
 * text/markdown), and all of them are joined into /llms-full.txt.
 */

export const GUIDES = ["connect", "build", "submit"] as const;
export type Guide = (typeof GUIDES)[number];

const usd = (value: number) => `$${value.toFixed(2)}`;

const capsTable = `| Setting | Default | What it does |
| --- | --- | --- |
| \`maxPerCallUsdt\` | ${usd(CAPS.perCall)} | Never pay more than this for one call |
| \`maxSessionUsdt\` | ${usd(CAPS.session)} | Total per running proxy |
| \`maxDailyUsdt\` | ${usd(CAPS.daily)} | Total per UTC day on this machine |
| \`confirmAboveUsdt\` | ${usd(CAPS.confirmAbove)} | Payments at or above this need your approval |`;

function listingLine(mcp: Mcp): string {
  return `- [${mcp.name}](${SITE_URL}/mcp/${mcp.id}.md): ${mcp.tagline}. ${mcp.tools.length} paid ${mcp.tools.length === 1 ? "tool" : "tools"}, ${priceRange(mcp.tools)} per call, pay with ${payLabel(mcp)}.`;
}

export function listingMarkdown(mcp: Mcp): string {
  const listed = formatDate(mcp.addedAt);
  return `# ${mcp.name}

> ${mcp.tagline}. A ${isLive(mcp) ? "live" : "PaidMCP example"} paid MCP server: ${mcp.tools.length} ${mcp.tools.length === 1 ? "tool" : "tools"}, ${priceRange(mcp.tools)} per call, paid with ${payLabel(mcp)} over x402.

${mcp.description}

- Page: ${SITE_URL}/mcp/${mcp.id}
- Endpoint: ${mcp.endpoint} (MCP at ${mcp.endpoint}/mcp)
- Listing: ${isLive(mcp) ? "live" : "example"}${mcp.trialSupported ? ", free testnet trial" : ""}
- Pay with: ${payLabel(mcp)}
- Author: ${mcp.author}
- Source: ${mcp.github}
- Tags: ${mcp.tags.join(", ")}${listed ? `\n- Listed: ${listed}` : ""}

## Tools and prices

Prices are per call, in US dollars. The amount in the server's 402 response is what is actually charged.

| Tool | Price per call | What it does |
| --- | --- | --- |
${mcp.tools.map((tool) => `| \`${tool.name}\` | ${money(tool.priceUsdt)} | ${tool.description.replace(/\|/g, "\\|")} |`).join("\n")}

## Connect

With spend caps, through \`paidmcp-client\` (recommended):

\`\`\`json
${managedConfig(mcp)}
\`\`\`

Or print that config after checking the endpoint and your wallet:

\`\`\`bash
${connectCommand(mcp)}
\`\`\`

Native MCP URL, for clients that already speak x402:

\`\`\`json
${nativeConfig(mcp)}
\`\`\`

## Checks

PaidMCP's CI checks every listing before it is accepted and again every day: the endpoint answers MCP \`initialize\`, every listed tool appears in the live \`tools/list\`, an unpaid call gets a standard x402 payment request, and a payment with an invalid signature is rejected.
`;
}

export function homeMarkdown(): string {
  const live = mcps.filter(isLive);
  const examples = mcps.filter((mcp) => !isLive(mcp));
  return `# Paid MCP servers, pay per call with x402

> PaidMCP is the open directory of paid MCP servers. Find tools priced in cents, connect in one step, and let your agent settle each call in stablecoins over x402. No signup, no API keys, no subscription.

${stats.servers} servers and ${stats.tools} paid tools are listed, from ${money(stats.lowestPrice)} per call. Every listing's endpoint is checked by CI before it is accepted and again every day.

## How a paid call works

1. Your agent calls a tool at the server's \`/mcp\` endpoint, like any other MCP tool call.
2. The server answers 402 Payment Required with the exact amount, token and chain. Nothing has been charged yet.
3. Your wallet signs a stablecoin payment that fits inside your caps, the call is retried with it, and the result comes back.

## Live servers

${live.map(listingLine).join("\n")}

## Example servers

${examples.map(listingLine).join("\n")}

## Guides

- [Connect and pay](${SITE_URL}/connect.md): wallet setup, spend caps, going live
- [Build a paid MCP server](${SITE_URL}/build.md): the open template, priced tools, deploy
- [Submit a listing](${SITE_URL}/submit.md): listing rules and what CI checks

## Questions

**What is a paid MCP server?** An MCP server whose tools cost money to call. Each tool has a price per call in US dollars, and the caller pays for exactly the calls it makes.

**What is x402?** An open payment protocol built on the HTTP 402 Payment Required status code. The server replies with a price, the client attaches a signed stablecoin payment, and the request goes through. It needs no account.

**Do I need crypto to try it?** No. \`paidmcp-client\` starts in test mode on Base Sepolia, and listings marked free trial give you free calls there.

**How do I stop my agent overspending?** \`paidmcp-client\` enforces caps: ${usd(CAPS.perCall)} per call, ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day by default, with approval required at ${usd(CAPS.confirmAbove)} or more.
`;
}

const guides: Record<Guide, () => string> = {
  connect: () => `# Connect and pay

> Connect a paid MCP server in four steps. Start free on the Base Sepolia testnet, then pay per call in stablecoins with per-call, session and daily caps.

Your wallet lives on your machine, and your caps are checked before any payment is signed. Needs Node.js 20 or newer.

## 1. Create a wallet with caps

\`\`\`bash
npx paidmcp-client init
npx paidmcp-client wallet
\`\`\`

The first command writes \`~/.paidmcp/config.json\` with a new seed phrase, Base Sepolia testnet defaults and your spend caps. The second shows your address and balances.

## 2. Pick a server and connect

Take any endpoint from the directory (${SITE_URL}/directory.json). Listings marked free trial give you free calls on testnet.

\`\`\`bash
npx paidmcp-client connect https://crypto-prices.paidmcp.dev
\`\`\`

## 3. Paste the config and call a tool

Add the printed snippet to your MCP client (for example Cursor or Claude Desktop) and restart it:

\`\`\`json
{
  "mcpServers": {
    "crypto-prices": {
      "command": "npx",
      "args": ["paidmcp-client", "run", "https://crypto-prices.paidmcp.dev"]
    }
  }
}
\`\`\`

Paid tools look like any other tool. Small payments go through on their own; larger ones ask you first.

## 4. Go live when you trust it

Set \`"networkMode": "live"\` in \`~/.paidmcp/config.json\` and fund the wallet with USDC on Base or USDT0 on Plasma. Your caps stay as you set them.

## Spend guardrails

Defaults in \`~/.paidmcp/config.json\`, in US dollars:

${capsTable}

- A payment that needs approval is shown by your MCP client. If the client cannot show prompts, the payment is refused with an explanation. It is never approved silently.
- Caps are reserved before a payment is signed, so parallel calls cannot exceed them.
- When a limit stops a call, the tool result says which limit it was.
- The client pays only USDC on Base (Base Sepolia in test mode) and, in live mode, USDT0 on Plasma, at their official contract addresses. A server asking for any other token is refused.

Source and full reference: ${GITHUB.client}
`,

  build: () => `# Build a paid MCP server

> Fork the open PaidMCP template, give each tool a price in one line, and deploy a native MCP endpoint that settles in USDC on Base or USDT0 on Plasma. Free on testnet until you go live.

Template: ${GITHUB.template} (MIT). Examples: ${GITHUB.examples}. Needs Node.js 22 or newer.

## 1. Fork and run

\`\`\`bash
npm install
npm run setup
npm run dev
\`\`\`

Setup creates \`.env\` and a receiver wallet. Test mode uses Base Sepolia, so nothing costs real money.

## 2. Define paid tools

Tools live in \`src/tools.ts\`. Each has a name, a description, a price, a schema and a handler:

\`\`\`ts
definePaidTool({
  name: "echo",
  description: "Echoes input back.",
  priceUsdt: 0.01,
  inputSchema: z.object({
    message: z.string(),
  }),
  handler: async (input) => ({
    echoed: input.message,
  }),
}),
\`\`\`

\`priceUsdt\` is the price per call in US dollars. The server exposes the tools over MCP at \`/mcp\` and enforces x402 on every \`tools/call\`.

## 3. Deploy

Configs for Fly.io (\`deploy/fly.toml\`) and Railway (\`deploy/railway.json\`), plus \`deploy/Dockerfile\`.

## 4. Go live and list it

Set \`NETWORK_MODE=live\` to accept mainnet payments, then submit your endpoint: ${SITE_URL}/submit.md

## What the template handles

- Unknown tools and invalid arguments are rejected before any tool code runs, and are never charged.
- If a paid tool fails, the payment is not settled, so the caller is not charged.
- A payment signature can only be used by one request at a time.
- Free trial calls per client: 10 by default in test mode, 0 in live mode.
- Every paid and trial call is logged to SQLite (\`npm run calls:recent\`).
- Payment-enforcement tests run with no chain and no network (\`npm test\`).

Security notice: forks of the template made before 18 Nov 2026 let paid tools be called for free. See ${GITHUB.template}/blob/main/SECURITY.md
`,

  submit: () => `# Submit a listing

> List your x402 MCP server in the PaidMCP directory with one pull request against directory.json. CI connects to your endpoint and tells you what to fix.

Repository: ${GITHUB.directory}. An entry builder is at ${SITE_URL}/submit

## Steps

1. Fork ${GITHUB.directory}. One pull request per listing.
2. Add your entry to the \`mcps\` array in \`directory.json\`.
3. Check your endpoint: \`pnpm run check:endpoints -- --id <your-id>\`
4. Open a pull request with your endpoint, a maintainer contact and the check output.

## Entry format

\`\`\`json
{
  "id": "your-mcp-id",
  "name": "Your MCP Name",
  "tagline": "One-line value proposition",
  "description": "What your paid MCP does.",
  "author": "your-team-or-handle",
  "github": "https://github.com/your-org/your-repo",
  "endpoint": "https://your-mcp.example.com",
  "listingType": "live",
  "trialSupported": false,
  "chains": ["base"],
  "tools": [
    { "name": "your_tool", "description": "What it does", "priceUsdt": 0.01 }
  ],
  "tags": ["your-tag"],
  "addedAt": "YYYY-MM-DD"
}
\`\`\`

## Listing rules

- \`endpoint\` is the HTTPS base URL. Clients connect to \`<endpoint>/mcp\`, so do not include \`/mcp\`.
- \`chains\` lists only chains your endpoint accepts payment on, at most 4, from the chain table in ${SITE_URL}/directory.json.
- \`tools\` lists paid tools only, at most 30, with names matching your live \`tools/list\`. \`priceUsdt\` is the price per call in US dollars.
- Up to 8 lowercase \`tags\`. \`id\` is a lowercase slug.

## What CI checks

- \`validate:data\`: the listing rules above.
- \`check:endpoints\`: \`<endpoint>/mcp\` answers MCP \`initialize\`, every listed tool appears in the live \`tools/list\`, an unpaid \`tools/call\` asks for an x402 payment in a standard format, and a payment with an invalid signature is rejected.
- Prettier formatting and a production build.

After merge, every listing is re-checked daily. Listings whose endpoint stops responding may be removed.
`,
};

export function guideMarkdown(guide: Guide): string {
  return guides[guide]();
}

/** The Markdown for a path such as [], ["connect"] or ["mcp", "<id>"]. */
export function markdownFor(slug: string[]): string | null {
  if (slug.length === 0) return homeMarkdown();
  if (slug.length === 1 && (GUIDES as readonly string[]).includes(slug[0])) {
    return guideMarkdown(slug[0] as Guide);
  }
  if (slug.length === 2 && slug[0] === "mcp") {
    const mcp = mcps.find((item) => item.id === slug[1]);
    return mcp ? listingMarkdown(mcp) : null;
  }
  return null;
}

/** Every path that has a Markdown version. */
export function markdownPaths(): string[][] {
  return [
    [],
    ...GUIDES.map((guide) => [guide]),
    ...mcps.map((mcp) => ["mcp", mcp.id]),
  ];
}

export function llmsTxt(): string {
  const live = mcps.filter(isLive);
  const examples = mcps.filter((mcp) => !isLive(mcp));

  return `# PaidMCP

> The open directory of paid MCP servers. Each tool has a price per call in US dollars, and callers pay in stablecoins over x402 (HTTP 402 Payment Required). No signup, no API keys, no subscription.

How a paid call works: the client calls a tool at \`<endpoint>/mcp\`, the server answers 402 with the amount, token and chain, the client attaches a signed payment and retries, and the result comes back.

To pay safely, use \`paidmcp-client\`, a local proxy with spend caps: ${usd(CAPS.perCall)} per call, ${usd(CAPS.session)} per session and ${usd(CAPS.daily)} per day by default, with approval required at ${usd(CAPS.confirmAbove)} or more. It starts on the Base Sepolia testnet.

Every page on ${SITE_URL} has a Markdown version at the same URL plus \`.md\`, and also returns Markdown when the request sends \`Accept: text/markdown\`.

## Guides

- [Connect and pay](${SITE_URL}/connect.md): wallet setup, spend caps, going live
- [Build a paid MCP server](${SITE_URL}/build.md): the open template, priced tools, deploy
- [Submit a listing](${SITE_URL}/submit.md): entry format, listing rules and what CI checks

## Live servers

${live.map(listingLine).join("\n")}

## Example servers

${examples.map(listingLine).join("\n")}

## Data

- [directory.json](${SITE_URL}/directory.json): every listing, tool and price as JSON, plus the chain and token table
- [llms-full.txt](${SITE_URL}/llms-full.txt): the guides and every listing in one Markdown file

## Optional

- [paidmcp-client](${GITHUB.client}): source of the managed-wallet MCP proxy
- [Server template](${GITHUB.template}): source of the native MCP server that charges per call
- [Example servers](${GITHUB.examples}): source of the PaidMCP reference servers
- [Directory](${GITHUB.directory}): source of this site and directory.json
`;
}

export function llmsFullTxt(): string {
  // Each page keeps its own H1, so the file reads as the pages back to back.
  return [
    homeMarkdown(),
    ...GUIDES.map(guideMarkdown),
    ...mcps.map(listingMarkdown),
  ].join("\n---\n\n");
}

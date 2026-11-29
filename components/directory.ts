import data from "../directory.json";
import { chains, paymentOptions } from "./chains";

export type Tool = { name: string; description: string; priceUsdt: number };

export type Mcp = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  author: string;
  github: string;
  endpoint: string;
  listingType?: string;
  trialSupported?: boolean;
  chains?: string[];
  tools: Tool[];
  tags: string[];
  addedAt?: string;
};

/** Live listings first, then the PaidMCP examples, each in file order. */
export const mcps: Mcp[] = [...(data.mcps as Mcp[])].sort(
  (a, b) => Number(isLive(b)) - Number(isLive(a)),
);

export function isLive(mcp: Pick<Mcp, "listingType">): boolean {
  return (mcp.listingType ?? "example") === "live";
}

export function getMcp(id: string): Mcp | undefined {
  return mcps.find((mcp) => mcp.id === id);
}

/** A price per call in US dollars: $0.003 below a dollar, $5.00 above. */
export function money(value: number): string {
  return `$${value < 1 ? value.toFixed(3) : value.toFixed(2)}`;
}

export function priceRange(tools: Tool[]): string {
  const prices = tools.map((tool) => tool.priceUsdt);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? money(low) : `${money(low)} to ${money(high)}`;
}

export function payLabel(mcp: Pick<Mcp, "chains">): string {
  return paymentOptions(mcp.chains) || "USDC on Base";
}

/** The key used for this server in an MCP client config. */
export function serverKey(mcp: Pick<Mcp, "id" | "endpoint">): string {
  try {
    return new URL(mcp.endpoint).hostname.split(".")[0] || mcp.id;
  } catch {
    return mcp.id;
  }
}

export function managedConfig(mcp: Pick<Mcp, "id" | "endpoint">): string {
  return `{
  "mcpServers": {
    "${serverKey(mcp)}": {
      "command": "npx",
      "args": [
        "paidmcp-client",
        "run",
        "${mcp.endpoint}"
      ]
    }
  }
}`;
}

export function nativeConfig(mcp: Pick<Mcp, "id" | "endpoint">): string {
  return `{
  "mcpServers": {
    "${serverKey(mcp)}-native": {
      "url": "${mcp.endpoint}/mcp"
    }
  }
}`;
}

export function connectCommand(mcp: Pick<Mcp, "endpoint">): string {
  return `npx paidmcp-client connect ${mcp.endpoint}`;
}

/** Chains that at least one listing accepts payment on, in chains.json order. */
export const listedChains = chains.filter((chain) =>
  mcps.some((mcp) => (mcp.chains ?? []).includes(chain.id)),
);

export const stats = {
  servers: mcps.length,
  tools: mcps.reduce((total, mcp) => total + mcp.tools.length, 0),
  lowestPrice: Math.min(
    ...mcps.flatMap((mcp) => mcp.tools.map((tool) => tool.priceUsdt)),
  ),
  chains: listedChains.length,
};

export function formatDate(iso: string | undefined): string | null {
  if (!iso) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Other listings that share the most tags with this one. */
export function relatedMcps(mcp: Mcp, count = 3): Mcp[] {
  return mcps
    .filter((other) => other.id !== mcp.id)
    .map((other) => ({
      other,
      shared: other.tags.filter((tag) => mcp.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, count)
    .map((entry) => entry.other);
}

"use client";

import { useEffect, useState } from "react";
import type { Chain } from "./chains";
import { isLive, type Mcp } from "./directory";
import { Search } from "./icons";
import { McpCard } from "./McpCard";

type ListingType = "all" | "live" | "example";

const types: { id: ListingType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "example", label: "Examples" },
];

function matches(mcp: Mcp, query: string, type: ListingType, chain: string) {
  const haystack = [
    mcp.name,
    mcp.tagline,
    mcp.description,
    mcp.author,
    ...mcp.tags,
    ...mcp.tools.map((tool) => tool.name),
  ]
    .join(" ")
    .toLowerCase();
  return (
    (query === "" || haystack.includes(query)) &&
    (type === "all" || isLive(mcp) === (type === "live")) &&
    (chain === "all" || (mcp.chains ?? []).includes(chain))
  );
}

/** Search and filters for the listings. Every card is in the server HTML. */
export function DirectoryBrowser({
  mcps,
  chains,
}: {
  mcps: Mcp[];
  chains: Chain[];
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<ListingType>("all");
  const [chain, setChain] = useState("all");

  // Shared links such as /?q=json&chain=base still open filtered. The page
  // itself is static, so the URL is read once in the browser.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const c = params.get("chain");
    const frame = requestAnimationFrame(() => {
      if (q) setQuery(q);
      if (c && chains.some((item) => item.id === c)) setChain(c);
    });
    return () => cancelAnimationFrame(frame);
  }, [chains]);

  const update = (next: { query?: string; chain?: string }) => {
    const q = next.query ?? query;
    const c = next.chain ?? chain;
    if (next.query !== undefined) setQuery(next.query);
    if (next.chain !== undefined) setChain(next.chain);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (c !== "all") params.set("chain", c);
    const search = params.toString();
    window.history.replaceState(
      null,
      "",
      search ? `?${search}#directory` : window.location.pathname,
    );
  };

  const shown = mcps.filter((mcp) =>
    matches(mcp, query.trim().toLowerCase(), type, chain),
  );
  const count = (id: ListingType) =>
    mcps.filter((mcp) => id === "all" || isLive(mcp) === (id === "live"))
      .length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="pm-h2">Browse the directory</h2>
          <p className="max-w-[60ch] text-[15px] text-muted">
            Every listing answers a real x402 payment check before it appears
            here, and again every day after.
          </p>
        </div>
        <p aria-live="polite" className="font-mono text-[13px] text-faint">
          {shown.length} of {mcps.length} servers
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="relative min-w-0 flex-[1_1_280px]">
          <label className="sr-only" htmlFor="directory-search">
            Search servers, tools or tags
          </label>
          <Search className="pointer-events-none absolute left-[15px] top-[15px] text-faint" />
          <input
            id="directory-search"
            type="search"
            className="pm-input"
            placeholder="Search servers, tools or tags"
            value={query}
            onChange={(event) => update({ query: event.target.value })}
          />
        </div>
        <div
          role="group"
          aria-label="Listing type"
          className="flex flex-wrap gap-2"
        >
          {types.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pm-chip"
              aria-pressed={type === item.id}
              onClick={() => setType(item.id)}
            >
              {item.label} {count(item.id)}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Chain" className="flex flex-wrap gap-2">
          <button
            type="button"
            className="pm-chip"
            aria-pressed={chain === "all"}
            onClick={() => update({ chain: "all" })}
          >
            Any chain
          </button>
          {chains.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pm-chip"
              aria-pressed={chain === item.id}
              onClick={() => update({ chain: item.id })}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pm-stagger grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((mcp) => (
          <McpCard key={mcp.id} mcp={mcp} />
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[14px] border border-dashed border-line-2 px-6 py-10 text-center">
          <p className="pm-h3 text-lg">Nothing matches that yet</p>
          <p className="max-w-[46ch] text-sm text-muted">
            Try a tool name like &quot;json&quot; or &quot;price&quot;, or clear
            the filters. If the tool you need does not exist, you could be the
            one to list it.
          </p>
          <button
            type="button"
            className="pm-btn"
            onClick={() => {
              setType("all");
              update({ query: "", chain: "all" });
            }}
          >
            Clear filters
          </button>
        </div>
      ) : null}
    </div>
  );
}

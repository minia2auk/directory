"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "@/components/icons";
import { McpCard } from "@/components/McpCard";
import { ChipGroup } from "@/components/ui/ChipGroup";
import type { CardData } from "@/lib/card";
import type { Chain } from "@/lib/chains";
import { home } from "@/lib/content/home";

type ListingType = "all" | "live" | "example";
type Filters = { query: string; type: ListingType; chain: string };

const noFilters: Filters = { query: "", type: "all", chain: "all" };
const URL_WRITE_DELAY_MS = 300;

function matchesType(card: CardData, type: ListingType): boolean {
  return type === "all" || card.live === (type === "live");
}

function filtersFromParams(params: URLSearchParams, chains: Chain[]): Filters {
  const type = params.get("type");
  const chain = params.get("chain");
  return {
    query: params.get("q") ?? "",
    type: type === "live" || type === "example" ? type : "all",
    chain: chain && chains.some((item) => item.id === chain) ? chain : "all",
  };
}

function searchString(filters: Filters): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.chain !== "all") params.set("chain", filters.chain);
  return params.toString();
}

type Props = { cards: CardData[]; chains: Chain[] };

/**
 * The directory with search and filters. Filters start from the URL, so a
 * shared link such as /?q=json&chain=base opens filtered, and the URL follows
 * the filters as they change.
 *
 * Reading the URL makes this part client-rendered, so the page wraps it in
 * <Suspense> with <DirectoryFallback>: the static HTML still holds every card.
 */
export function DirectoryBrowser({ cards, chains }: Props) {
  const params = useSearchParams();
  const [filters, setFilters] = useState(() =>
    filtersFromParams(params, chains),
  );

  // Keep the address bar in step, after typing pauses: browsers rate-limit
  // history updates and each one re-renders the router.
  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchString(filters);
      if (search === window.location.search.slice(1)) return;
      window.history.replaceState(
        null,
        "",
        search ? `?${search}` : window.location.pathname,
      );
    }, URL_WRITE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [filters]);

  return (
    <DirectoryView
      cards={cards}
      chains={chains}
      filters={filters}
      onChange={(change) => setFilters((value) => ({ ...value, ...change }))}
    />
  );
}

/** The unfiltered directory, shown in the static HTML and while loading. */
export function DirectoryFallback({ cards, chains }: Props) {
  return <DirectoryView cards={cards} chains={chains} filters={noFilters} />;
}

function DirectoryView({
  cards,
  chains,
  filters,
  onChange = () => {},
}: Props & {
  filters: Filters;
  onChange?: (change: Partial<Filters>) => void;
}) {
  const query = filters.query.trim().toLowerCase();
  const shown = cards.filter(
    (card) =>
      card.searchText.includes(query) &&
      matchesType(card, filters.type) &&
      (filters.chain === "all" || card.chains.includes(filters.chain)),
  );
  const count = (type: ListingType) =>
    cards.filter((card) => matchesType(card, type)).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="pm-h2">Browse the directory</h2>
          <p className="max-w-[60ch] text-15 text-muted">{home.checked}</p>
        </div>
        <p aria-live="polite" className="font-mono text-13 text-faint">
          {shown.length} of {cards.length} servers
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="relative min-w-0 flex-[1_1_280px]">
          <label className="sr-only" htmlFor="directory-search">
            Search servers, tools or tags
          </label>
          <Search className="pointer-events-none absolute left-4 top-4 text-faint" />
          <input
            id="directory-search"
            type="search"
            className="pm-input"
            placeholder="Search servers, tools or tags"
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
          />
        </div>
        <ChipGroup
          label="Listing type"
          value={filters.type}
          onChange={(type) => onChange({ type })}
          options={[
            { value: "all", label: `All ${count("all")}` },
            { value: "live", label: `Live ${count("live")}` },
            { value: "example", label: `Examples ${count("example")}` },
          ]}
        />
        <ChipGroup
          label="Chain"
          value={filters.chain}
          onChange={(chain) => onChange({ chain })}
          options={[
            { value: "all", label: "Any chain" },
            ...chains.map((chain) => ({ value: chain.id, label: chain.label })),
          ]}
        />
      </div>

      <div className="pm-stagger grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((card) => (
          <McpCard key={card.id} card={card} />
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line-2 px-6 py-10 text-center">
          <p className="pm-h3 text-lg">Nothing matches that yet</p>
          <p className="max-w-[46ch] text-sm text-muted">
            Try a tool name like &quot;json&quot; or &quot;price&quot;, or clear
            the filters. If the tool you need does not exist, you could be the
            one to list it.
          </p>
          <button
            type="button"
            className="pm-btn"
            onClick={() => onChange(noFilters)}
          >
            Clear filters
          </button>
        </div>
      ) : null}
    </div>
  );
}

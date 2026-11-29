"use client";

import { useState } from "react";
import type { Chain } from "./chains";
import { CopyButton } from "./CopyButton";
import { money } from "./directory";
import { ArrowRight } from "./icons";
import { GITHUB } from "./site";

type Form = {
  name: string;
  author: string;
  tagline: string;
  endpoint: string;
  github: string;
  tool: string;
  price: string;
  tags: string;
};

const initial: Form = {
  name: "Your MCP Name",
  author: "your-team-or-handle",
  tagline: "One-line value proposition",
  endpoint: "https://your-mcp.example.com",
  github: "https://github.com/your-org/your-repo",
  tool: "your_tool",
  price: "0.01",
  tags: "your-tag",
};

// The same limits scripts/validate-directory.mjs enforces in CI.
const MAX_PRICE = 10;
const MAX_CHAINS = 4;
const MAX_TAGS = 8;

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Builds a directory.json entry in the browser. Nothing is sent anywhere. */
export function ListingBuilder({
  chains,
  today,
}: {
  chains: Chain[];
  today: string;
}) {
  const [form, setForm] = useState(initial);
  const [picked, setPicked] = useState<string[]>(["base"]);

  const set =
    (key: keyof Form) => (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((value) => ({ ...value, [key]: event.target.value }));

  const id = slug(form.name);
  const price = Number(form.price);
  const priceOk =
    form.price.trim() !== "" &&
    Number.isFinite(price) &&
    price > 0 &&
    price <= MAX_PRICE;
  const tags = form.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const endpointOk =
    /^https:\/\/[^\s/]+/.test(form.endpoint) &&
    !/\/mcp\/?$/.test(form.endpoint);
  const chainIds = chains
    .map((chain) => chain.id)
    .filter((chainId) => picked.includes(chainId));

  const byToken = new Map<string, string[]>();
  for (const chain of chains) {
    if (!picked.includes(chain.id)) continue;
    byToken.set(chain.token, [
      ...(byToken.get(chain.token) ?? []),
      chain.label,
    ]);
  }
  const pay =
    [...byToken]
      .map(([token, labels]) => `${token} on ${labels.join(", ")}`)
      .join(" · ") || "Pick at least one chain";

  const checks = [
    {
      ok: id !== "",
      text: id ? `The id will be ${id}` : "Add a name so an id can be made",
    },
    { ok: endpointOk, text: "Endpoint is an HTTPS base URL without /mcp" },
    {
      ok: priceOk,
      text: `Price is above zero and at most $${MAX_PRICE}, in US dollars`,
    },
    {
      ok: chainIds.length >= 1 && chainIds.length <= MAX_CHAINS,
      text: `Between 1 and ${MAX_CHAINS} chains you accept payment on`,
    },
    {
      ok:
        tags.length >= 1 &&
        tags.length <= MAX_TAGS &&
        tags.every((tag) => tag === tag.toLowerCase()),
      text: `1 to ${MAX_TAGS} lowercase tags`,
    },
  ];

  const entry = JSON.stringify(
    {
      id: id || "your-mcp-id",
      name: form.name,
      tagline: form.tagline,
      description: "What your paid MCP does.",
      author: form.author,
      github: form.github,
      endpoint: form.endpoint,
      listingType: "live",
      trialSupported: false,
      chains: chainIds,
      tools: [
        {
          name: form.tool,
          description: "What it does",
          priceUsdt: priceOk ? price : 0,
        },
      ],
      tags,
      addedAt: today,
    },
    null,
    2,
  );

  const field = (
    key: keyof Form,
    label: string,
    options: { type?: string; mono?: boolean; inputMode?: "decimal" } = {},
  ) => (
    <div className="pm-field">
      <label htmlFor={`listing-${key}`}>{label}</label>
      <input
        id={`listing-${key}`}
        type={options.type ?? "text"}
        inputMode={options.inputMode}
        className={options.mono ? "font-mono text-[13px]" : undefined}
        value={form[key]}
        onChange={set(key)}
        spellCheck={false}
        autoComplete="off"
      />
    </div>
  );

  return (
    <>
      <section className="py-[clamp(32px,5vw,60px)]">
        <div className="pm-wrap flex flex-wrap items-start gap-x-12 gap-y-8">
          <form
            className="pm-card flex min-w-0 flex-[1_1_460px] flex-col gap-[18px] p-[clamp(20px,3vw,28px)]"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="flex flex-col gap-1.5">
              <h2 className="pm-h3 text-[22px]">1. Describe your server</h2>
              <p className="text-sm text-muted">
                Nothing is sent anywhere. This only builds the entry for you to
                copy.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("name", "Name")}
              {field("author", "Author or team")}
            </div>
            {field("tagline", "Tagline, one line")}
            {field("endpoint", "Endpoint (HTTPS base URL, without /mcp)", {
              type: "url",
              mono: true,
            })}
            {field("github", "GitHub repository", { type: "url", mono: true })}
            <div className="grid gap-4 sm:grid-cols-2">
              {field("tool", "First paid tool", { mono: true })}
              {field("price", "Price per call, in US dollars", {
                mono: true,
                inputMode: "decimal",
              })}
            </div>
            {field("tags", "Tags, comma separated")}
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium text-muted">
                Chains you accept payment on
              </span>
              <div
                role="group"
                aria-label="Chains you accept payment on"
                className="flex flex-wrap gap-2"
              >
                {chains.map((chain) => {
                  const on = picked.includes(chain.id);
                  return (
                    <button
                      key={chain.id}
                      type="button"
                      className="pm-chip"
                      aria-pressed={on}
                      onClick={() =>
                        setPicked((value) =>
                          on
                            ? value.filter((item) => item !== chain.id)
                            : [...value, chain.id],
                        )
                      }
                    >
                      {chain.label} · {chain.token}
                    </button>
                  );
                })}
              </div>
            </div>
          </form>

          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <h2 className="pm-h3 text-[22px]">
                2. Check it and copy the entry
              </h2>
              <p className="text-sm text-muted">
                This is how your listing will look in the directory.
              </p>
            </div>

            <article className="pm-card flex min-w-0 flex-col gap-3.5 p-[22px]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="pm-h3 break-words text-[19px] leading-tight">
                    {form.name}
                  </h3>
                  <span className="break-words font-mono text-xs text-faint">
                    by {form.author}
                  </span>
                </div>
                <span className="pm-badge pm-badge-live">Live</span>
              </div>
              <p className="break-words text-sm leading-normal text-muted">
                {form.tagline}
              </p>
              <div className="flex items-baseline gap-2 border-t border-line pt-3.5 font-mono text-[13px]">
                <span className="min-w-0 truncate">{form.tool}</span>
                <span className="pm-leader" aria-hidden="true" />
                <span className="font-medium text-accent">
                  {priceOk ? money(price) : "$?"}
                </span>
              </div>
              <span className="text-xs text-muted">{pay}</span>
            </article>

            <ul aria-live="polite" className="flex flex-col gap-2.5">
              {checks.map((check) => (
                <li
                  key={check.text}
                  className="flex items-center gap-3 text-sm text-muted"
                >
                  <span
                    className={`${check.ok ? "pm-badge pm-badge-live" : "pm-badge pm-badge-warn"} min-w-11 flex-none justify-center`}
                  >
                    {check.ok ? "OK" : "Fix"}
                  </span>
                  <span className="min-w-0 break-words">{check.text}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2.5">
              <pre className="pm-code">{entry}</pre>
              <div className="flex flex-wrap gap-x-3 gap-y-2.5">
                <CopyButton
                  text={entry}
                  label="Copy entry"
                  className="pm-btn pm-btn-primary"
                />
                <a
                  href={`${GITHUB.directory}/fork`}
                  className="pm-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fork the directory
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-[clamp(32px,5vw,60px)]">
        <div className="pm-wrap flex flex-col gap-6">
          <h2 className="pm-h2 text-[clamp(1.5rem,2.8vw,2rem)]">
            3. Open the pull request
          </h2>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <li className="pm-card flex min-w-0 flex-col gap-2.5 bg-bg p-[22px]">
              <span className="font-mono text-[13px] text-faint">01</span>
              <h3 className="pm-h3 text-lg">Fork paidmcp/directory</h3>
              <p className="text-sm leading-relaxed text-muted">
                One pull request per listing keeps reviews quick.
              </p>
            </li>
            <li className="pm-card flex min-w-0 flex-col gap-2.5 bg-bg p-[22px]">
              <span className="font-mono text-[13px] text-faint">02</span>
              <h3 className="pm-h3 text-lg">Paste your entry</h3>
              <p className="text-sm leading-relaxed text-muted">
                Add it to the mcps array in directory.json. Leave other entries
                as they are.
              </p>
            </li>
            <li className="pm-card flex min-w-0 flex-col gap-2.5 bg-bg p-[22px]">
              <span className="font-mono text-[13px] text-faint">03</span>
              <h3 className="pm-h3 text-lg">Run the endpoint check</h3>
              <p className="text-sm leading-relaxed text-muted">
                The same check CI runs, on your machine first.
              </p>
              <pre className="pm-code mt-auto whitespace-pre-wrap break-words px-3.5 py-3">
                pnpm run check:endpoints -- --id {id || "your-mcp-id"}
              </pre>
            </li>
            <li className="pm-card flex min-w-0 flex-col gap-2.5 bg-bg p-[22px]">
              <span className="font-mono text-[13px] text-accent">04</span>
              <h3 className="pm-h3 text-lg">Open the PR</h3>
              <p className="text-sm leading-relaxed text-muted">
                The template asks for your endpoint, a maintainer contact and
                the check output.
              </p>
              <a
                href={`${GITHUB.directory}/compare`}
                className="pm-arrow mt-auto text-sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open a pull request
                <ArrowRight />
              </a>
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}

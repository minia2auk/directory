# paidmcp/directory

Next.js directory site for discoverability of paid MCP servers.

End users can connect:

- natively to MCP (`<endpoint>/mcp`)
- via managed wallet mode (`paidmcp-client`) for spend caps/confirmations

## Listing categories

- `listingType: "live"` for production, third-party paid MCPs.
- `listingType: "example"` for reference/demo MCPs from PaidMCP examples.

The homepage renders these sections separately.

## User-facing features

- Search, listing-type and chain filters on a static home page (shared links such as `/?q=json&chain=base` still open filtered)
- Listing pages with a clickable price list, a sample paid-call replay, connect snippets (managed wallet, native URL, CLI) and a spend estimator
- Connect walkthrough at `/connect`, build guide at `/build`, and a listing builder at `/submit` that generates a `directory.json` entry
- Dark and light themes (follows the system setting, with a toggle)
- Favicon, Apple touch icon and generated share images for the site and for every listing
- Optional Plausible analytics via `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`

## For agents and search engines

- `/llms.txt`: a short map of the site in the [llms.txt format](https://llmstxt.org/), linking to the Markdown pages below
- `/llms-full.txt`: the guides and every listing in one Markdown file
- Markdown versions of every page at the same URL plus `.md` (`/index.md`, `/connect.md`, `/build.md`, `/submit.md`, `/mcp/<id>.md`). The page URL itself also answers in Markdown when the request sends `Accept: text/markdown`. Each HTML page advertises its Markdown version with `<link rel="alternate" type="text/markdown">`, and each Markdown response points back with a canonical `Link` header and is marked `noindex` so search engines index the HTML page only. The text lives in `components/markdown.ts`; keep the guides there in step with the pages.
- `/directory.json`: the listings and chain table as JSON (CORS open)
- `robots.txt` allows everything and names the AI search crawlers and user-triggered fetchers explicitly
- JSON-LD on the home page (site, organization, listing index, FAQ) and on listing pages (software, price range, breadcrumb)
- `skills/paidmcp/SKILL.md`: an agent skill that teaches an agent to find tools here, show prices first and pay only through `paidmcp-client`

The site shows the skill (a hero tab and the "let your agent do it" path on `/connect`) only when `NEXT_PUBLIC_SKILL_INSTALL_CMD` is set to the install command, for example `npx skills add paidmcp/directory`. Set it after you have run that command against the published skill and seen it work.

## Design

Tokens, component classes and motion live in `app/globals.css`; Tailwind utilities map onto the tokens (`bg-surface`, `text-muted`, `text-accent`, `font-head`, `font-mono`). Motion is CSS only, uses transform and opacity, and is switched off under `prefers-reduced-motion`.

## Commands

```bash
pnpm install
pnpm run dev
```

## Data source

Listings are stored in `directory.json` and updated via pull requests.

### How to request a listing

1. Fork this repo.
2. Add your MCP object to `directory.json` under `mcps`.
3. Use `listingType: "live"` for real public services.
4. Check your endpoint: `pnpm run check:endpoints -- --id <your-id>`.
5. Open a PR. The PR template asks for your endpoint, maintainer contact, and the check output.
6. Optionally set `trialSupported: true` if your MCP supports free testnet onboarding.

### Listing rules

`pnpm run validate:data` enforces these, and CI runs it on every PR:

- `endpoint` is the HTTPS base URL. Clients connect to `<endpoint>/mcp`, so don't include `/mcp`.
- `chains` must come from `chains.json` and list only chains your endpoint accepts payment on (max 4). To request a new chain, open a PR that adds it to `chains.json` along with a live listing that uses it.
- `tools` lists paid tools only, max 30, with names matching your live `tools/list`. `priceUsdt` is the price per call in US dollars; the token users pay with depends on the chain (see `token` in `chains.json`, e.g. USDC on Base, USDT0 on Plasma).
- Up to 8 lowercase `tags`. `id` is a lowercase slug.
- Only the documented fields are accepted. Put maintainer contact in the PR body and your project README.
- One PR per listing. Listings whose endpoint stops responding may be removed.

### Automated checks

Every PR runs:

- `validate:data`: the listing rules above.
- `format:check`: Prettier formatting (don't reformat other entries).
- `check:endpoints` on new or changed listings:
  - `<endpoint>/mcp` must answer MCP `initialize`, and every listed tool must appear in the live `tools/list`.
  - An unpaid `tools/call` must ask for an x402 payment in a standard format that x402 clients (the official `@x402` libraries, `paidmcp-client`) can read:
    - **HTTP 402** with the PaymentRequired in the base64 `PAYMENT-REQUIRED` header ([x402 v2 HTTP transport](https://github.com/coinbase/x402/tree/main/specs/transports-v2)). x402 v1 may put it in the JSON body instead.
    - **In the tool result** ([x402 MCP transport](https://github.com/coinbase/x402/blob/main/specs/transports-v2/mcp.md)): the PaymentRequired object itself, not wrapped in another object, in `structuredContent`, a JSON text content item, or `_meta["x402/error"]`. It is paid via `_meta["x402/payment"]`.
    - **A payment link**: `{ url, status: 402, challenge }` in one of those places, paid over HTTP 402 at that URL.
  - **The server must actually read payments.** The check sends a payment with an invalid, all-zero signature the way the server asked for it. Such a payment can never be settled. Like a real x402 client's payment, it copies the challenge's `resource` and `extensions`, so it is just as large. The answer must be an x402 rejection that says why:
    - a new payment request (HTTP 402, or a PaymentRequired in the tool result) whose `error` differs from the unpaid one (for example "invalid signature"), or
    - a failed `x402/payment-response` (`success: false`).

    An HTTP 5xx, a dropped connection, a generic tool error, or the same answer as no payment all fail.

  - The probe calls the first listed tool with placeholder arguments. It uses `const`, `default` or `examples` from the tool's input schema when they are given, so add `examples` if your tool would reject a placeholder like `"test"` before checking payment.

- A production build.

A daily workflow runs `check:endpoints` on every listing and keeps one open issue (label `endpoint-health`) listing anything that fails.

## License

MIT. See `LICENSE`.

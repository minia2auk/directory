import type { Metadata } from "next";
import Link from "next/link";
import {
  BuildPriceProvider,
  EarningsCalculator,
  PricedToolCode,
} from "../../components/BuildPlayground";
import { Check } from "../../components/icons";
import { GITHUB } from "../../components/site";

export const metadata: Metadata = {
  title: "Build a paid MCP server: charge per call with x402",
  description:
    "Fork the open PaidMCP template, price each MCP tool in one line and get paid per call in USDC on Base or USDT0 on Plasma. Free on testnet.",
  alternates: { canonical: "/build", types: { "text/markdown": "/build.md" } },
};

const steps = [
  {
    title: "Fork and run",
    body: "Setup creates .env and a receiver wallet. Test mode uses Base Sepolia, so nothing costs real money.",
    code: "npm install\nnpm run setup\nnpm run dev",
  },
  {
    title: "Define paid tools",
    body: "A name, a description, a price, a schema and a handler. The server exposes them over MCP and enforces x402 on every call.",
    code: "src/tools.ts",
  },
  {
    title: "Deploy anywhere",
    body: "Ready-made configs for Fly.io and Railway, plus a Dockerfile for everything else.",
    code: "deploy/fly.toml\ndeploy/railway.json\ndeploy/Dockerfile",
  },
  {
    title: "Go live and list it",
    body: "Switch to mainnet with one variable, then add your endpoint to the directory so agents can find it.",
    code: "NETWORK_MODE=live",
  },
];

const handled = [
  "Unknown tools and invalid arguments are rejected before any tool code runs, and are never charged.",
  "If a paid tool fails, the payment is not settled, so the caller is not charged.",
  "A payment signature can only be used by one request at a time.",
  "Free trial calls per client: 10 by default in test mode, 0 in live mode.",
  "Every paid and trial call is logged to SQLite. See the latest with npm run calls:recent.",
  "Payment-enforcement tests run with no chain and no network: npm test.",
];

export default function BuildPage() {
  return (
    <main>
      <BuildPriceProvider>
        <section className="pm-dots border-b border-line">
          <div className="pm-wrap grid items-center gap-[clamp(32px,5vw,64px)] pb-[clamp(40px,6vw,72px)] pt-[clamp(40px,7vw,84px)] lg:grid-cols-2">
            <div className="pm-stagger flex min-w-0 flex-col gap-[22px]">
              <p className="pm-eyebrow text-muted">Build, open source, MIT</p>
              <h1 className="pm-h1 text-[clamp(2.375rem,5.2vw,4.125rem)]">
                MCP servers that{" "}
                <span className="pm-hl">get paid per call.</span>
              </h1>
              <p className="max-w-[54ch] text-[clamp(1rem,1.5vw,1.1875rem)] leading-relaxed text-muted">
                Fork the open template, give each tool a price in one line, and
                deploy a native MCP endpoint that settles in USDC on Base or
                USDT0 on Plasma. Free on testnet until you go live.
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-2.5">
                <a
                  href={GITHUB.template}
                  className="pm-btn pm-btn-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fork the template
                </a>
                <a
                  href={GITHUB.examples}
                  className="pm-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  See example servers
                </a>
              </div>
            </div>
            <PricedToolCode />
          </div>
        </section>

        <section className="py-[clamp(40px,6vw,72px)]">
          <div className="pm-wrap flex flex-col gap-7">
            <div className="flex flex-col gap-2">
              <h2 className="pm-h2">From fork to first paid call</h2>
              <p className="max-w-[60ch] text-[15px] text-muted">
                Needs Node.js 22 or newer. Everything below runs on testnet
                first.
              </p>
            </div>
            <ol className="pm-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="pm-card flex min-w-0 flex-col gap-3 p-[22px]"
                >
                  <span
                    className={`font-mono text-[13px] ${index === steps.length - 1 ? "text-accent" : "text-faint"}`}
                  >
                    0{index + 1}
                  </span>
                  <h3 className="pm-h3 text-[19px]">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">
                    {step.body}
                  </p>
                  <pre className="pm-code mt-auto px-3.5 py-3">{step.code}</pre>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-line bg-surface py-[clamp(40px,6vw,72px)]">
          <div className="pm-wrap flex flex-wrap items-start gap-x-14 gap-y-10">
            <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
              <div className="flex flex-col gap-2">
                <h2 className="pm-h2 text-[clamp(1.5rem,2.8vw,2rem)]">
                  The payment edge cases are already handled
                </h2>
                <p className="max-w-[56ch] text-[15px] text-muted">
                  You write the tool. The template takes care of the parts that
                  lose money when they go wrong.
                </p>
              </div>
              <ul className="grid gap-x-8 gap-y-4 text-sm leading-normal text-muted sm:grid-cols-2">
                {handled.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-0.5 flex-none text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-xl border border-warn bg-warn-soft px-[18px] py-4">
                <span className="pm-badge pm-badge-warn">Security notice</span>
                <p className="flex-[1_1_280px] text-sm leading-normal">
                  Forked the template before 18 Nov 2026? Older forks let paid
                  tools be called for free.{" "}
                  <a
                    href={`${GITHUB.template}/blob/main/SECURITY.md`}
                    className="pm-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Check if you are affected
                  </a>
                </p>
              </div>
            </div>
            <aside className="min-w-0 flex-[1_1_340px]">
              <EarningsCalculator />
            </aside>
          </div>
        </section>
      </BuildPriceProvider>

      <section className="border-t border-line py-[clamp(40px,6vw,72px)]">
        <div className="pm-wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2">
            <h2 className="pm-h2">Server running? Put it where agents look.</h2>
            <p className="max-w-[56ch] text-[15px] text-muted">
              A listing is one pull request. CI checks your endpoint and tells
              you exactly what to fix.
            </p>
          </div>
          <Link href="/submit" className="pm-btn pm-btn-primary">
            Submit your listing
          </Link>
        </div>
      </section>
    </main>
  );
}

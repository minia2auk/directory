import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryBrowser } from "../components/DirectoryBrowser";
import { Faq, faqJsonLd, type FaqItem } from "../components/Faq";
import { HeroInstall } from "../components/HeroInstall";
import { JsonLd } from "../components/JsonLd";
import { PaidCall } from "../components/PaidCall";
import {
  listedChains,
  mcps,
  money,
  payLabel,
  stats,
} from "../components/directory";
import { ArrowRight, Check } from "../components/icons";
import {
  CAPS,
  GITHUB,
  SITE_NAME,
  SITE_URL,
  SKILL_COMMAND,
} from "../components/site";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "text/markdown": "/index.md" } },
};

const faq: FaqItem[] = [
  {
    question: "What is a paid MCP server?",
    answer:
      "An MCP server whose tools cost money to call. Instead of a subscription or an API key, each tool has a price per call in US dollars, and the caller pays for exactly the calls it makes.",
  },
  {
    question: "What is x402?",
    answer:
      "An open payment protocol built on the HTTP 402 Payment Required status code. The server replies with a price, the client attaches a signed stablecoin payment, and the request goes through. It needs no account, which is why it suits AI agents.",
  },
  {
    question: "Do I need crypto to try it?",
    answer:
      "No. The client starts in test mode on Base Sepolia, and listings marked free trial give you free calls there. Switch to live mode when you are ready to pay with USDC on Base or USDT0 on Plasma.",
  },
  {
    question: "How do I stop my agent overspending?",
    answer: `The client enforces caps you set: $${CAPS.perCall.toFixed(2)} per call, $${CAPS.session} per session and $${CAPS.daily} per day by default. Any payment of $${CAPS.confirmAbove.toFixed(2)} or more needs your approval in your MCP client, and caps are reserved before a payment is signed.`,
  },
  {
    question: "How do I list my server?",
    answer:
      "Add your entry to directory.json and open a pull request. CI connects to your endpoint, confirms every listed tool exists and checks that an unpaid call gets a real x402 payment request.",
  },
];

const installOptions = [
  ...(SKILL_COMMAND
    ? [
        {
          id: "skill",
          label: "Agent skill",
          command: SKILL_COMMAND,
          hint: "Teaches your agent to search this directory, read prices and stay inside your spend caps.",
        },
      ]
    : []),
  {
    id: "cli",
    label: "Wallet CLI",
    command: "npx paidmcp-client init",
    hint: "Creates a local wallet with spend caps on the Base Sepolia testnet. Free to try.",
  },
];

const ticker = mcps.flatMap((mcp) => mcp.tools.slice(0, 2));

const steps = [
  {
    badge: "tools/call",
    badgeClass: "pm-badge",
    title: "Your agent calls a tool",
    body: "Any MCP client works. The call goes to the server's /mcp endpoint like any other tool call.",
  },
  {
    badge: "402 quote",
    badgeClass: "pm-badge pm-badge-warn",
    title: "The server names its price",
    body: "It answers 402 Payment Required with the exact amount, token and chain. Nothing has been charged yet.",
  },
  {
    badge: "200 paid",
    badgeClass: "pm-badge pm-badge-live",
    title: "Pay, then get the result",
    body: "Your wallet signs a stablecoin payment that fits inside your caps, the call is retried with it, and the result comes back.",
  },
];

function Ticker({ hidden }: { hidden?: boolean }) {
  return (
    <div className="flex gap-9 pr-9" aria-hidden={hidden}>
      {ticker.map((tool, index) => (
        <span
          key={`${tool.name}-${index}`}
          className="inline-flex items-baseline gap-2.5 whitespace-nowrap font-mono text-[13px] text-muted"
        >
          {tool.name}
          <span className="font-medium text-accent">
            {money(tool.priceUsdt)}
          </span>
        </span>
      ))}
    </div>
  );
}

export default function HomePage() {
  const example = mcps[0];
  const exampleTool = example.tools[0];

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description:
            "The open directory of paid MCP servers that charge per call over x402.",
          publisher: { "@id": `${SITE_URL}/#organization` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: SITE_URL,
          logo: `${SITE_URL}/apple-icon`,
          description:
            "Open infrastructure for MCP servers that charge AI agents per call in stablecoins over x402.",
          sameAs: [GITHUB.org],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Paid MCP servers",
          numberOfItems: mcps.length,
          itemListElement: mcps.map((mcp, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: mcp.name,
            url: `${SITE_URL}/mcp/${mcp.id}`,
          })),
        }}
      />
      <JsonLd data={faqJsonLd(faq)} />

      <section className="pm-dots border-b border-line">
        <div className="pm-wrap grid items-center gap-[clamp(32px,5vw,64px)] pb-[clamp(40px,6vw,76px)] pt-[clamp(40px,7vw,88px)] lg:grid-cols-2">
          <div className="pm-stagger flex min-w-0 flex-col gap-[22px]">
            <p className="pm-eyebrow flex items-center gap-2.5 text-muted">
              <span className="pm-live" aria-hidden="true" />
              {stats.servers} servers, every endpoint probed daily
            </p>
            <h1 className="pm-h1 text-[clamp(2.375rem,5.4vw,4.25rem)]">
              Paid MCP servers your agent can{" "}
              <span className="pm-hl">pay per call.</span>
            </h1>
            <p className="max-w-[54ch] text-[clamp(1rem,1.5vw,1.1875rem)] leading-relaxed text-muted">
              Find tools priced in cents, connect in one step, and let your
              agent settle each call in stablecoins over x402. No signup, no API
              keys, no subscription.
            </p>
            <HeroInstall options={installOptions} />
            <Link href="/build" className="pm-arrow">
              Building a server? List it and get paid per call
              <ArrowRight />
            </Link>
          </div>

          <PaidCall
            className="pm-rise min-w-0"
            header={`one paid call to ${example.name}`}
            tool={exampleTool.name}
            price={exampleTool.priceUsdt}
            pay={payLabel(example)}
          />
        </div>
      </section>

      <section
        aria-label="Directory at a glance"
        className="border-b border-line"
      >
        <dl className="pm-wrap grid grid-cols-2 gap-5 py-[22px] md:grid-cols-4">
          {[
            { value: stats.servers, label: "servers listed" },
            { value: stats.tools, label: "paid tools" },
            {
              value: money(stats.lowestPrice),
              label: "lowest price per call",
            },
            {
              value: stats.chains,
              label: `chains: ${listedChains.map((chain) => chain.label).join(", ")}`,
            },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-0.5">
              <dt className="text-[13px] text-muted">{stat.label}</dt>
              <dd className="font-head text-[28px] font-semibold tracking-tight">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="pm-marquee-box border-b border-line bg-surface">
        <div className="pm-marquee py-[13px]">
          <Ticker />
          <Ticker hidden />
        </div>
      </div>

      <section
        id="directory"
        className="pm-wrap py-[clamp(40px,6vw,76px)]"
        aria-label="Directory"
      >
        <DirectoryBrowser mcps={mcps} chains={listedChains} />
      </section>

      <section className="border-t border-line bg-surface py-[clamp(40px,6vw,76px)]">
        <div className="pm-wrap flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h2 className="pm-h2">How a paid call works</h2>
            <p className="max-w-[60ch] text-[15px] text-muted">
              x402 puts the price inside the request. There is no account to
              open and no key to rotate.
            </p>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-3 rounded-[14px] border border-line bg-bg p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[13px] text-faint">
                    0{index + 1}
                  </span>
                  <span className={step.badgeClass}>{step.badge}</span>
                </div>
                <h3 className="pm-h3 text-xl">{step.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line py-[clamp(40px,6vw,76px)]">
        <div className="pm-wrap grid gap-5 lg:grid-cols-2">
          <div className="pm-card flex flex-col gap-[18px] p-[clamp(24px,3vw,36px)]">
            <span className="pm-eyebrow text-faint">If you run agents</span>
            <h3 className="pm-h3 text-[clamp(1.375rem,2.4vw,1.75rem)] leading-tight">
              Give your agent a budget, not a credit card.
            </h3>
            <ul className="flex flex-col gap-3 text-[15px] text-muted">
              {[
                `Caps per call, per session and per day. The defaults are $${CAPS.perCall.toFixed(2)}, $${CAPS.session} and $${CAPS.daily}.`,
                `Any payment of $${CAPS.confirmAbove.toFixed(2)} or more waits for your approval.`,
                "Start free on the Base Sepolia testnet and switch to live when you trust it.",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <Check className="mt-[3px] flex-none text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link href="/connect" className="pm-arrow mt-auto">
              Connect and pay guide
              <ArrowRight />
            </Link>
          </div>
          <div className="pm-card flex flex-col gap-[18px] p-[clamp(24px,3vw,36px)]">
            <span className="pm-eyebrow text-faint">
              If you build MCP servers
            </span>
            <h3 className="pm-h3 text-[clamp(1.375rem,2.4vw,1.75rem)] leading-tight">
              Price a tool in one line. Get paid on every call.
            </h3>
            <ul className="flex flex-col gap-3 text-[15px] text-muted">
              <li className="flex gap-3">
                <Check className="mt-[3px] flex-none text-accent" />
                <span>
                  Set{" "}
                  <code className="font-mono text-[13px] text-ink">
                    priceUsdt: 0.01
                  </code>{" "}
                  on a tool in the open template and deploy.
                </span>
              </li>
              <li className="flex gap-3">
                <Check className="mt-[3px] flex-none text-accent" />
                <span>
                  Payments settle to a wallet you control, in USDC on Base or
                  USDT0 on Plasma.
                </span>
              </li>
              <li className="flex gap-3">
                <Check className="mt-[3px] flex-none text-accent" />
                <span>
                  Listing is one pull request. CI checks your endpoint for you.
                </span>
              </li>
            </ul>
            <Link href="/build" className="pm-arrow mt-auto">
              Build and list your server
              <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-[clamp(40px,6vw,76px)]">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">Questions people ask first</h2>
            <p className="text-[15px] text-muted">
              Short answers, with the details in the guides.
            </p>
          </div>
          <div className="min-w-0 flex-[999_1_520px]">
            <Faq items={faq} />
          </div>
        </div>
      </section>
    </main>
  );
}

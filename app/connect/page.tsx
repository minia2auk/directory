import type { Metadata } from "next";
import { ConnectGuide } from "../../components/ConnectGuide";
import { Faq, faqJsonLd, type FaqItem } from "../../components/Faq";
import { JsonLd } from "../../components/JsonLd";
import { SKILL_COMMAND } from "../../components/site";

export const metadata: Metadata = {
  title: "Connect and pay: use paid MCP servers with spend caps",
  description:
    "Connect a paid MCP server in four steps. Start free on Base Sepolia testnet, then pay per call in USDC with per-call, session and daily caps.",
  alternates: {
    canonical: "/connect",
    types: { "text/markdown": "/connect.md" },
  },
};

const faq: FaqItem[] = [
  {
    question: "A call was refused by a limit",
    answer:
      "The tool result says which limit stopped it. Raise maxPerCallUsdt, maxSessionUsdt, maxDailyUsdt or confirmAboveUsdt in ~/.paidmcp/config.json if you meant to allow it.",
  },
  {
    question: "My client cannot show approval prompts",
    answer:
      "Then a payment that needs approval is refused with an explanation. It is never approved silently. To allow larger payments without a prompt, raise confirmAboveUsdt.",
  },
  {
    question: "Which tokens can the client pay with?",
    answer:
      "USDC on Base (Base Sepolia in test mode) and, in live mode, USDT0 on Plasma, at their official contract addresses. A server asking for any other token is refused.",
  },
];

const agentFiles = [
  {
    href: "/llms.txt",
    body: "A short map of the site for coding agents: what PaidMCP is, how to connect and where the data lives.",
  },
  {
    href: "/connect.md",
    body: "Any page as Markdown: add .md to its URL, or send Accept: text/markdown. The whole site in one file is at /llms-full.txt.",
  },
  {
    href: "/directory.json",
    body: "Every listing, tool and price as JSON. It is the same source the site is built from.",
  },
];

export default function ConnectPage() {
  return (
    <main>
      <JsonLd data={faqJsonLd(faq)} />
      <ConnectGuide skillCommand={SKILL_COMMAND} />

      <section className="border-t border-line bg-surface py-[clamp(32px,5vw,60px)]">
        <div className="pm-wrap flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="pm-h2">Built to be read by agents</h2>
            <p className="max-w-[60ch] text-[15px] text-muted">
              The same directory, without the HTML. Point an agent at any of
              these.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {agentFiles.map((file) => (
              <a
                key={file.href}
                href={file.href}
                className="pm-card pm-card-hover flex flex-col gap-2.5 bg-bg p-[22px]"
              >
                <span className="font-mono text-[15px] font-medium text-accent">
                  {file.href}
                </span>
                <span className="text-sm leading-normal text-muted">
                  {file.body}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line py-[clamp(32px,5vw,60px)]">
        <div className="pm-wrap flex flex-wrap gap-x-16 gap-y-6">
          <div className="flex flex-[1_1_260px] flex-col gap-2">
            <h2 className="pm-h2">If something stops a call</h2>
            <p className="text-[15px] text-muted">
              It is almost always a guardrail doing its job.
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

"use client";

import Link from "next/link";
import { useState } from "react";
import { CopyButton } from "./CopyButton";
import { money } from "./directory";
import { CAPS } from "./site";

type Step = {
  title: string;
  body: React.ReactNode;
  code?: string;
  copy?: boolean;
  wrap?: boolean;
};

const exampleEndpoint = "https://crypto-prices.paidmcp.dev";

const exampleConfig = `{
  "mcpServers": {
    "crypto-prices": {
      "command": "npx",
      "args": [
        "paidmcp-client",
        "run",
        "${exampleEndpoint}"
      ]
    }
  }
}`;

const manualSteps: Step[] = [
  {
    title: "Create a wallet with caps",
    body: "This writes ~/.paidmcp/config.json with a new seed phrase, Base Sepolia testnet defaults and your spend caps. The second command shows your address and balances.",
    code: "npx paidmcp-client init\nnpx paidmcp-client wallet",
    copy: true,
  },
  {
    title: "Pick a server and connect",
    body: (
      <>
        Copy any endpoint from{" "}
        <Link href="/#directory" className="pm-link">
          the directory
        </Link>
        . Listings marked free trial give you free calls on testnet, so this one
        costs nothing.
      </>
    ),
    code: `npx paidmcp-client connect ${exampleEndpoint}`,
    copy: true,
  },
  {
    title: "Paste the config and call a tool",
    body: "Add the printed snippet to Cursor or Claude Desktop and restart it. Paid tools look like any other tool. Small payments go through on their own, larger ones ask you first.",
    code: exampleConfig,
    copy: true,
  },
  {
    title: "Go live when you trust it",
    body: "Set the mode to live in ~/.paidmcp/config.json and fund the wallet with USDC on Base or USDT0 on Plasma. Your caps stay exactly as you set them.",
    code: '"networkMode": "live"',
  },
];

function agentSteps(skillCommand: string): Step[] {
  return [
    {
      title: "Add the PaidMCP skill",
      body: "One command installs a SKILL.md that Claude Code, Cursor, Codex and other skill-aware agents pick up on their own.",
      code: skillCommand,
      copy: true,
    },
    {
      title: "Ask for what you need",
      body: "No server names, no config. Describe the job in plain words.",
      code: "Find a paid tool that audits email deliverability for acme.io and tell me what it costs before you run it.",
      wrap: true,
    },
    {
      title: "The agent compares prices",
      body: "The skill tells it to read directory.json, match tools to the task, and show you the server, the tool and the price per call before anything is paid.",
    },
    {
      title: "It pays inside your caps",
      body: "Calls go through paidmcp-client, so the same per-call, session and daily caps apply, and larger payments still wait for your approval.",
    },
  ];
}

const samplePrices = [0.001, 0.01, 0.05, 0.25, 5];

function outcome(price: number) {
  if (price > CAPS.perCall) {
    return {
      badge: "Refused",
      className: "pm-badge pm-badge-warn",
      text: `Over the $${CAPS.perCall.toFixed(2)} per-call cap. Nothing is signed, and the tool result tells you which limit stopped it.`,
    };
  }
  if (price >= CAPS.confirmAbove) {
    return {
      badge: "Asks you first",
      className: "pm-badge",
      text: `At $${CAPS.confirmAbove.toFixed(2)} or more, your MCP client shows an approval prompt before the payment is signed.`,
    };
  }
  return {
    badge: "Paid automatically",
    className: "pm-badge pm-badge-live",
    text: `Under the $${CAPS.confirmAbove.toFixed(2)} approval threshold and inside every cap, so the call just runs.`,
  };
}

const caps = [
  { key: "maxPerCallUsdt", value: CAPS.perCall },
  { key: "maxSessionUsdt", value: CAPS.session },
  { key: "maxDailyUsdt", value: CAPS.daily },
  { key: "confirmAboveUsdt", value: CAPS.confirmAbove },
];

export function ConnectGuide({
  skillCommand,
}: {
  skillCommand: string | null;
}) {
  const [path, setPath] = useState<"manual" | "agent">("manual");
  const [price, setPrice] = useState(0.01);

  const steps =
    path === "agent" && skillCommand ? agentSteps(skillCommand) : manualSteps;
  const result = outcome(price);

  return (
    <>
      <section className="pm-dots border-b border-line">
        <div className="pm-wrap pm-stagger flex flex-col gap-5 pb-[clamp(32px,5vw,60px)] pt-[clamp(36px,6vw,72px)]">
          <p className="pm-eyebrow text-muted">Connect and pay</p>
          <h1 className="pm-h1 max-w-[18ch] text-[clamp(2.125rem,4.8vw,3.75rem)]">
            Give your agent a budget.{" "}
            <span className="pm-hl">Start free on testnet.</span>
          </h1>
          <p className="max-w-[58ch] text-[clamp(1rem,1.5vw,1.125rem)] leading-relaxed text-muted">
            Four steps from nothing to a paid tool call. Your wallet lives on
            your machine, and your caps are checked before any payment is
            signed.
          </p>
          {skillCommand ? (
            <div
              role="group"
              aria-label="Choose a setup path"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                className="pm-chip"
                aria-pressed={path === "manual"}
                onClick={() => setPath("manual")}
              >
                Set it up yourself
              </button>
              <button
                type="button"
                className="pm-chip"
                aria-pressed={path === "agent"}
                onClick={() => setPath("agent")}
              >
                Let your agent do it
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="py-[clamp(32px,5vw,60px)]">
        <div className="pm-wrap flex flex-wrap items-start gap-x-14 gap-y-10">
          <ol
            key={path}
            className="pm-stagger flex min-w-0 flex-[999_1_560px] flex-col gap-9"
          >
            {steps.map((step, index) => {
              const last = index === steps.length - 1;
              return (
                <li key={step.title} className="flex gap-[18px]">
                  <span
                    aria-hidden="true"
                    className={`inline-flex size-9 flex-none items-center justify-center rounded-full font-mono text-[13px] ${
                      last
                        ? "bg-brand font-medium text-brand-ink"
                        : "border border-line-2 text-muted"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <h2 className="pm-h3 mt-1 text-[21px]">{step.title}</h2>
                    <p className="text-[15px] leading-relaxed text-muted">
                      {step.body}
                    </p>
                    {step.code ? (
                      <pre
                        className={`pm-code ${step.wrap ? "whitespace-pre-wrap" : ""}`}
                      >
                        {step.code}
                      </pre>
                    ) : null}
                    {step.code && step.copy ? (
                      <div>
                        <CopyButton text={step.code} />
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>

          <aside className="min-w-0 flex-[1_1_340px] lg:sticky lg:top-6">
            <div className="pm-card flex flex-col gap-4 p-[22px]">
              <div className="flex flex-col gap-1.5">
                <h2 className="pm-h3 text-xl">Your spend guardrails</h2>
                <p className="text-sm text-muted">
                  The defaults in ~/.paidmcp/config.json. Change any of them.
                </p>
              </div>
              <dl className="flex flex-col gap-2.5 font-mono text-[13px]">
                {caps.map((cap) => (
                  <div key={cap.key} className="flex items-baseline gap-2">
                    <dt className="text-muted">{cap.key}</dt>
                    <span className="pm-leader" aria-hidden="true" />
                    <dd className="font-medium">${cap.value.toFixed(2)}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-col gap-2.5 border-t border-line pt-4">
                <p className="text-sm font-medium">
                  What happens when a tool costs
                </p>
                <div
                  role="group"
                  aria-label="Tool price"
                  className="flex flex-wrap gap-2"
                >
                  {samplePrices.map((value) => (
                    <button
                      key={value}
                      type="button"
                      className="pm-chip font-mono"
                      aria-pressed={price === value}
                      onClick={() => setPrice(value)}
                    >
                      {money(value)}
                    </button>
                  ))}
                </div>
                <div
                  aria-live="polite"
                  className="flex flex-col items-start gap-2 rounded-xl bg-surface-2 p-4"
                >
                  <span
                    key={result.badge}
                    className={`${result.className} pm-rise`}
                  >
                    {result.badge}
                  </span>
                  <p className="text-sm leading-normal text-muted">
                    {result.text}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

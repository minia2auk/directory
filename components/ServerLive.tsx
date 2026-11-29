"use client";

import Link from "next/link";
import { useState } from "react";
import { CopyButton } from "./CopyButton";
import { money, type Tool } from "./directory";
import { ArrowRight, Check } from "./icons";
import { PaidCall } from "./PaidCall";
import { CAPS } from "./site";

type Mode = "managed" | "native" | "cli";

const checks = [
  "The endpoint answers MCP initialize at /mcp.",
  "Every listed tool appears in the live tools/list.",
  "An unpaid call gets a standard x402 payment request.",
  "A payment with an invalid signature is rejected, so the server really reads payments.",
];

/** The interactive half of a listing: price list, sample call, connect, estimate. */
export function ServerLive({
  tools,
  pay,
  snippets,
}: {
  tools: Tool[];
  pay: string;
  snippets: Record<Mode, string>;
}) {
  const [picked, setPicked] = useState(tools[0].name);
  const [run, setRun] = useState(0);
  const [mode, setMode] = useState<Mode>("managed");
  const [calls, setCalls] = useState(1000);

  const tool = tools.find((item) => item.name === picked) ?? tools[0];
  const price = tool.priceUsdt;

  const modes: { id: Mode; label: string; hint: string; copy: string }[] = [
    {
      id: "managed",
      label: "Managed wallet",
      hint: "Recommended. paidmcp-client pays for you inside your spend caps and asks before larger payments.",
      copy: "Copy config",
    },
    {
      id: "native",
      label: "Native URL",
      hint: "No proxy. Use this if your MCP client already speaks x402 and manages its own wallet.",
      copy: "Copy config",
    },
    {
      id: "cli",
      label: "CLI",
      hint: "Prints the config for your client after checking the endpoint and your wallet.",
      copy: "Copy command",
    },
  ];
  const current = modes.find((item) => item.id === mode) ?? modes[0];

  return (
    <div className="pm-wrap flex flex-wrap items-start gap-x-12 gap-y-10">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 className="pm-h3 text-[clamp(1.375rem,2.4vw,1.75rem)]">
              Tools and prices
            </h2>
            <p className="text-sm text-muted">
              Pick a tool to replay a call and estimate what it will cost you.
            </p>
          </div>
          <ul className="pm-stagger border-t border-line">
            {tools.map((item) => {
              const on = item.name === tool.name;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    className="pm-row"
                    aria-pressed={on}
                    onClick={() => {
                      setPicked(item.name);
                      setRun((value) => value + 1);
                    }}
                  >
                    <span className="flex items-baseline gap-2.5 font-mono text-sm">
                      <span className="inline-flex items-center gap-2 font-medium">
                        {on ? (
                          <span className="pm-live" aria-hidden="true" />
                        ) : null}
                        {item.name}
                      </span>
                      <span className="pm-leader" aria-hidden="true" />
                      <span className="pm-price font-medium text-accent">
                        {money(item.priceUsdt)}
                      </span>
                    </span>
                    <span className="text-sm leading-snug text-muted">
                      {item.description}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pm-card flex flex-col gap-[18px] p-[clamp(20px,3vw,28px)]">
          <div className="flex flex-col gap-1.5">
            <h2 className="pm-h3 text-xl">What PaidMCP checks</h2>
            <p className="text-sm text-muted">
              Run by CI before a listing is accepted, then once a day against
              the live endpoint.
            </p>
          </div>
          <ul className="pm-run grid gap-x-7 gap-y-3.5 text-sm leading-normal text-muted sm:grid-cols-2">
            {checks.map((check) => (
              <li key={check} className="flex gap-3">
                <Check className="mt-0.5 flex-none text-accent" />
                <span>{check}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-5 lg:sticky lg:top-6">
        <PaidCall
          key={`${tool.name}-${run}`}
          header="replaying a sample call"
          tool={tool.name}
          price={price}
          pay={pay}
          action={
            <button
              type="button"
              className="pm-tchip"
              onClick={() => setRun((value) => value + 1)}
            >
              replay
            </button>
          }
        />

        <div id="connect" className="pm-card flex flex-col gap-3.5 p-[22px]">
          <h2 className="pm-h3 text-xl">Connect</h2>
          <div
            role="group"
            aria-label="Connection method"
            className="flex flex-wrap gap-2"
          >
            {modes.map((item) => (
              <button
                key={item.id}
                type="button"
                className="pm-chip"
                aria-pressed={item.id === mode}
                onClick={() => setMode(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <pre className="pm-code whitespace-pre-wrap [overflow-wrap:anywhere]">
            {snippets[mode]}
          </pre>
          <p className="text-[13px] leading-normal text-muted">
            {current.hint}
          </p>
          <CopyButton
            key={mode}
            text={snippets[mode]}
            label={current.copy}
            className="pm-btn pm-btn-primary"
          />
          <Link href="/connect" className="pm-arrow text-sm">
            First time paying for a tool? Start here
            <ArrowRight />
          </Link>
        </div>

        <div className="pm-card flex flex-col gap-3.5 p-[22px]">
          <h2 className="pm-h3 text-xl">Estimate your spend</h2>
          <div className="flex flex-col gap-1 font-mono text-sm">
            <span className="break-words font-medium">{tool.name}</span>
            <span className="flex items-baseline gap-2.5 text-[13px]">
              <span className="text-muted">per call</span>
              <span className="pm-leader" aria-hidden="true" />
              <span className="font-medium text-accent">{money(price)}</span>
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <label
              htmlFor="estimate-calls"
              className="flex justify-between gap-3 text-[13px] text-muted"
            >
              <span>Calls</span>
              <span className="font-mono text-ink">
                {calls.toLocaleString("en-US")}
              </span>
            </label>
            <input
              id="estimate-calls"
              type="range"
              className="pm-range"
              min={100}
              max={10000}
              step={100}
              value={calls}
              onChange={(event) => setCalls(Number(event.target.value))}
            />
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3.5">
            <span className="text-sm text-muted">Total</span>
            <span
              key={`${tool.name}-${calls}`}
              className="pm-pop font-head text-[32px] font-semibold tracking-tight"
            >
              ${(price * calls).toFixed(2)}
            </span>
          </div>
          <ul className="flex flex-col gap-2 text-[13px] leading-normal text-muted">
            <li>
              {price >= CAPS.confirmAbove
                ? `At $${CAPS.confirmAbove.toFixed(2)} or more per call, the client asks you to approve each payment.`
                : `Under the $${CAPS.confirmAbove.toFixed(2)} approval threshold, so calls run without a prompt.`}
            </li>
            <li>
              {price > CAPS.perCall
                ? `Above the default $${CAPS.perCall.toFixed(2)} per-call cap: raise maxPerCallUsdt to use this tool.`
                : `The default $${CAPS.daily} daily cap covers ${Math.floor(CAPS.daily / price + 1e-9).toLocaleString("en-US")} calls of this tool.`}
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

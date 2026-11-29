"use client";

import Link from "next/link";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { ArrowRight } from "@/components/icons";
import { ChipGroup } from "@/components/ui/ChipGroup";

const modes = [
  {
    value: "managed",
    label: "Managed wallet",
    hint: "Recommended. paidmcp-client pays for you inside your spend caps and asks before larger payments.",
    copy: "Copy config",
  },
  {
    value: "native",
    label: "Native URL",
    hint: "No proxy. Use this if your MCP client already speaks x402 and manages its own wallet.",
    copy: "Copy config",
  },
  {
    value: "cli",
    label: "CLI",
    hint: "Prints the config for your client after checking the endpoint and your wallet.",
    copy: "Copy command",
  },
] as const;

type Mode = (typeof modes)[number]["value"];

/** The three ways to connect a server, with the snippet for each. */
export function ConnectCard({ snippets }: { snippets: Record<Mode, string> }) {
  const [mode, setMode] = useState<Mode>("managed");
  const current = modes.find((item) => item.value === mode) ?? modes[0];

  return (
    <div id="connect" className="pm-card flex flex-col gap-3.5 p-5.5">
      <h2 className="pm-h3 text-xl">Connect</h2>
      <ChipGroup
        label="Connection method"
        value={mode}
        onChange={setMode}
        options={modes.map(({ value, label }) => ({ value, label }))}
      />
      <pre className="pm-code whitespace-pre-wrap [overflow-wrap:anywhere]">
        {snippets[mode]}
      </pre>
      <p className="text-13 leading-normal text-muted">{current.hint}</p>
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
  );
}

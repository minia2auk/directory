import Link from "next/link";
import { CopyButton } from "./CopyButton";
import {
  isLive,
  managedConfig,
  money,
  payLabel,
  priceRange,
  type Mcp,
} from "./directory";

export function McpCard({ mcp }: { mcp: Mcp }) {
  const live = isLive(mcp);
  const extra = mcp.tools.length - 3;

  return (
    <article className="pm-card pm-card-hover flex min-w-0 flex-col gap-4 p-[22px]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="pm-h3 text-[19px] leading-tight">
            <Link
              href={`/mcp/${mcp.id}`}
              className="pm-cardlink transition-colors"
            >
              {mcp.name}
            </Link>
          </h3>
          <span className="font-mono text-xs text-faint">by {mcp.author}</span>
        </div>
        <span className={live ? "pm-badge pm-badge-live" : "pm-badge"}>
          {live ? "Live" : "Example"}
        </span>
      </div>
      <p className="text-sm leading-normal text-muted">{mcp.tagline}</p>
      <ul className="flex flex-col gap-2 border-t border-line pt-3.5">
        {mcp.tools.slice(0, 3).map((tool) => (
          <li
            key={tool.name}
            className="flex items-baseline gap-2 font-mono text-[13px]"
          >
            <span className="min-w-0 truncate">{tool.name}</span>
            <span className="pm-leader" aria-hidden="true" />
            <span className="font-medium text-accent">
              {money(tool.priceUsdt)}
            </span>
          </li>
        ))}
      </ul>
      <p className="font-mono text-xs text-faint">
        {extra > 0 ? `+${extra} more, ` : ""}
        {priceRange(mcp.tools)} per call
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <span className="text-xs text-muted">
          {payLabel(mcp)}
          {mcp.trialSupported ? " · free testnet trial" : ""}
        </span>
        <CopyButton text={managedConfig(mcp)} label="Copy config" />
      </div>
    </article>
  );
}

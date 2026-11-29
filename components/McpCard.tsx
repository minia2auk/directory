import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { PriceRow } from "@/components/ui/PriceRow";
import type { CardData } from "@/lib/card";
import { mcpPath } from "@/lib/format";

/**
 * A listing in the directory. With `preview`, the same card without the link
 * or the copy button, for the listing builder.
 */
export function McpCard({
  card,
  preview = false,
}: {
  card: CardData;
  preview?: boolean;
}) {
  return (
    <article
      className={`pm-card flex min-w-0 flex-col gap-4 p-5.5 ${preview ? "" : "pm-card-hover"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="pm-h3 break-words text-xl leading-tight">
            {preview ? (
              card.name
            ) : (
              <Link
                href={mcpPath(card.id)}
                className="pm-cardlink transition-colors"
              >
                {card.name}
              </Link>
            )}
          </h3>
          <span className="break-words font-mono text-xs text-faint">
            by {card.author}
          </span>
        </div>
        <span className={card.live ? "pm-badge pm-badge-live" : "pm-badge"}>
          {card.live ? "Live" : "Example"}
        </span>
      </div>
      <p className="break-words text-sm leading-normal text-muted">
        {card.tagline}
      </p>
      <ul className="flex flex-col gap-2 border-t border-line pt-3.5">
        {card.tools.map((tool) => (
          <li key={tool.name}>
            <PriceRow name={tool.name} price={tool.price} />
          </li>
        ))}
      </ul>
      <p className="font-mono text-xs text-faint">{card.pricing}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
        <span className="text-xs text-muted">{card.pay}</span>
        {preview ? null : <CopyButton text={card.config} label="Copy config" />}
      </div>
    </article>
  );
}

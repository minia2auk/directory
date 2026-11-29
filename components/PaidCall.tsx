import { CAPS, capOutcome, type CapOutcome } from "@/lib/caps";
import { money, usd } from "@/lib/format";

const capLine: Record<CapOutcome, string> = {
  auto: `under ${usd(CAPS.confirmAbove)}, no prompt`,
  confirm: `${usd(CAPS.confirmAbove)} or more, asks you first`,
  refused: `over the ${usd(CAPS.perCall)} per-call cap`,
};

/**
 * The looping "one paid call" terminal: call, 402 quote, caps, outcome.
 * It illustrates the flow under the default caps; it is not a feed of real
 * calls. Give it a new `key` to restart the sequence.
 */
export function PaidCall({
  tool,
  price,
  pay,
  header,
  action,
  className = "",
}: {
  tool: string;
  price: number;
  /** How the server is paid, such as "USDC on Base". */
  pay: string;
  header: string;
  /** A control for the header bar, such as a replay button. */
  action?: React.ReactNode;
  className?: string;
}) {
  const outcome = capOutcome(price);
  const paid = outcome !== "refused";

  return (
    <div className={`pm-term rounded-2xl shadow-(--lift) ${className}`}>
      <div className="pm-bar" aria-hidden="true" />
      <div className="flex items-center justify-between gap-3 border-b border-t-line px-4 py-2.5 text-xs text-t-muted">
        <span className="inline-flex items-center gap-2">
          <span className="pm-live" aria-hidden="true" />
          {header}
        </span>
        {action}
      </div>
      <div className="flex flex-col gap-3.5 px-4 pb-5 pt-4">
        <div className="pm-l1 flex flex-col gap-0.5">
          <span className="text-t-muted">01 call</span>
          <span className="break-words">{tool}</span>
        </div>
        <div className="pm-l2 flex flex-col gap-0.5">
          <span className="text-t-warn">02 quote: 402 Payment Required</span>
          <span>
            {money(price)} <span className="text-t-muted">in {pay}</span>
          </span>
        </div>
        <div className="pm-l3 flex flex-col gap-0.5">
          <span className="text-t-muted">03 your caps</span>
          <span>
            {capLine[outcome]}{" "}
            <span className="text-t-muted">(daily cap {usd(CAPS.daily)})</span>
          </span>
        </div>
        <div className="pm-l4 flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className={paid ? "text-t-accent" : "text-t-warn"}>
              {paid ? "04 paid: 200 OK" : "04 refused: nothing signed"}
            </span>
            <span>
              {paid ? "result returned" : "raise the cap to allow it"}
              <span className="pm-caret" aria-hidden="true" />
            </span>
          </div>
          <span
            className={`pm-stamp flex-none rounded-md border-[1.5px] px-2.5 py-1 text-xs font-medium tracking-widest ${
              paid
                ? "border-t-accent text-t-accent"
                : "border-t-warn text-t-warn"
            }`}
            aria-hidden="true"
          >
            {paid ? `PAID ${money(price)}` : "OVER CAP"}
          </span>
        </div>
      </div>
    </div>
  );
}

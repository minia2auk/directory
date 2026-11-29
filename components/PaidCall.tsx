import { CAPS } from "./site";
import { money } from "./directory";

/**
 * The looping "one paid call" terminal: call, 402 quote, caps, paid.
 * It is an illustration of the flow, not a feed of real calls. Give it a new
 * `key` to restart the sequence (for example when another tool is picked).
 */
export function PaidCall({
  tool,
  args,
  price,
  pay,
  header,
  action,
  className = "",
}: {
  tool: string;
  args?: string;
  price: number;
  pay: string;
  header: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const needsApproval = price >= CAPS.confirmAbove;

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
          <span className="break-words">
            {tool}
            {args ? <span className="text-t-muted"> {args}</span> : null}
          </span>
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
            {needsApproval
              ? `$${CAPS.confirmAbove.toFixed(2)} or more, asks you first`
              : `under $${CAPS.confirmAbove.toFixed(2)}, no prompt`}{" "}
            <span className="text-t-muted">
              (daily cap ${CAPS.daily.toFixed(2)})
            </span>
          </span>
        </div>
        <div className="pm-l4 flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-t-accent">04 paid: 200 OK</span>
            <span>
              result returned
              <span className="pm-caret" aria-hidden="true" />
            </span>
          </div>
          <span
            className="pm-stamp flex-none rounded-md border-[1.5px] border-t-accent px-2.5 py-1 text-xs font-medium tracking-widest text-t-accent"
            aria-hidden="true"
          >
            PAID {money(price)}
          </span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { createContext, useContext, useState } from "react";

const prices = [0.001, 0.005, 0.01, 0.05];
const label = (price: number) =>
  `$${price < 0.01 ? price.toFixed(3) : price.toFixed(2)}`;

const PriceContext = createContext<{
  price: number;
  setPrice: (price: number) => void;
}>({ price: 0.01, setPrice: () => {} });

/** Shares the picked price between the code sample and the calculator. */
export function BuildPriceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [price, setPrice] = useState(0.01);
  return (
    <PriceContext.Provider value={{ price, setPrice }}>
      {children}
    </PriceContext.Provider>
  );
}

/** The tool definition from the template, with a price you can change. */
export function PricedToolCode() {
  const { price, setPrice } = useContext(PriceContext);

  return (
    <div className="pm-term pm-rise min-w-0 rounded-2xl shadow-(--lift)">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-t-line px-[18px] py-3">
        <span className="text-xs text-t-muted">Try a price</span>
        <div
          role="group"
          aria-label="Price per call"
          className="flex flex-wrap gap-1.5"
        >
          {prices.map((value) => (
            <button
              key={value}
              type="button"
              className="pm-tchip"
              aria-pressed={price === value}
              onClick={() => setPrice(value)}
            >
              {label(value)}
            </button>
          ))}
        </div>
      </div>
      <pre className="overflow-x-auto px-[18px] pb-[22px] pt-5 leading-[1.7]">
        <span className="text-t-muted">{"// src/tools.ts"}</span>
        {`
definePaidTool({
  name: "echo",
  description: "Echoes input back.",
`}
        <span
          key={price}
          className="pm-rise -mx-1.5 inline-block rounded bg-[rgba(210,255,77,0.16)] px-1.5 text-t-accent"
        >
          {`  priceUsdt: ${price},`}
        </span>
        {`
  inputSchema: z.object({
    message: z.string(),
  }),
  handler: async (input) => ({
    echoed: input.message,
  }),
}),`}
      </pre>
    </div>
  );
}

export function EarningsCalculator() {
  const { price } = useContext(PriceContext);
  const [perDay, setPerDay] = useState(2000);
  const monthly = (price * perDay * 30).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div className="pm-card flex flex-col gap-3.5 bg-bg p-[22px]">
      <div className="flex flex-col gap-1.5">
        <h2 className="pm-h3 text-xl">What could a tool earn?</h2>
        <p className="text-sm text-muted">
          Simple arithmetic on your own numbers. Uses the price you picked
          above.
        </p>
      </div>
      <div className="flex items-baseline gap-2.5 font-mono text-sm">
        <span>price per call</span>
        <span className="pm-leader" aria-hidden="true" />
        <span className="font-medium text-accent">{label(price)}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <label
          htmlFor="calls-per-day"
          className="flex justify-between gap-3 text-[13px] text-muted"
        >
          <span>Calls per day</span>
          <span className="font-mono text-ink">
            {perDay.toLocaleString("en-US")}
          </span>
        </label>
        <input
          id="calls-per-day"
          type="range"
          className="pm-range"
          min={100}
          max={20000}
          step={100}
          value={perDay}
          onChange={(event) => setPerDay(Number(event.target.value))}
        />
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3.5">
        <span className="text-sm text-muted">Per 30 days</span>
        <span
          key={monthly}
          className="pm-pop font-head text-[32px] font-semibold tracking-tight"
        >
          ${monthly}
        </span>
      </div>
      <p className="text-[13px] leading-normal text-faint">
        Gross, before any facilitator or network fees. Paid to the wallet you
        control.
      </p>
    </div>
  );
}

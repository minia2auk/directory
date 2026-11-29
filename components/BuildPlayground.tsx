"use client";

import { createContext, useContext, useState } from "react";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { PriceRow } from "@/components/ui/PriceRow";
import { RangeTotal } from "@/components/ui/RangeTotal";
import { toolSample } from "@/lib/content/build";
import { money, usd } from "@/lib/format";

const prices = [0.001, 0.005, 0.01, 0.05];
const DAYS = 30;

const Price = createContext<{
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
    <Price.Provider value={{ price, setPrice }}>{children}</Price.Provider>
  );
}

/** The tool definition from the template, with a price you can change. */
export function PricedToolCode() {
  const { price, setPrice } = useContext(Price);
  const sample = toolSample(price);

  return (
    <div className="pm-term pm-rise min-w-0 rounded-2xl shadow-(--lift)">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-t-line px-4.5 py-3">
        <span className="text-xs text-t-muted">Try a price</span>
        <ChipGroup
          label="Price per call"
          variant="terminal"
          value={price}
          onChange={setPrice}
          options={prices.map((value) => ({
            value,
            label: money(value),
          }))}
        />
      </div>
      <pre className="overflow-x-auto px-4.5 pb-5.5 pt-5 leading-[1.7]">
        <span className="text-t-muted">{"// src/tools.ts\n"}</span>
        {`${sample.before}\n`}
        <span key={price} className="pm-code-mark pm-rise">
          {sample.priceLine}
        </span>
        {`\n${sample.after}`}
      </pre>
    </div>
  );
}

/** Price times volume. Arithmetic on the visitor's own numbers. */
export function EarningsCalculator() {
  const { price } = useContext(Price);
  const [perDay, setPerDay] = useState(2000);

  return (
    <div className="pm-card flex flex-col gap-3.5 bg-bg p-5.5">
      <div className="flex flex-col gap-1.5">
        <h2 className="pm-h3 text-xl">What could a tool earn?</h2>
        <p className="text-sm text-muted">
          Simple arithmetic on your own numbers. Uses the price you picked
          above.
        </p>
      </div>
      <PriceRow
        name="price per call"
        price={money(price)}
        className="text-sm"
      />
      <RangeTotal
        label="Calls per day"
        value={perDay}
        min={100}
        max={20000}
        step={100}
        onChange={setPerDay}
        totalLabel={`Per ${DAYS} days`}
        total={usd(price * perDay * DAYS)}
        popKey={price}
      />
      <p className="text-13 leading-normal text-faint">
        Gross, before any facilitator or network fees. Paid to the wallet you
        control.
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { capOutcome, type CapOutcome } from "@/lib/caps";
import { capOutcomeText } from "@/lib/content/connect";
import { money } from "@/lib/format";

const samplePrices = [0.001, 0.01, 0.05, 0.25, 5];

const badge: Record<CapOutcome, string> = {
  auto: "pm-badge pm-badge-live",
  confirm: "pm-badge",
  refused: "pm-badge pm-badge-warn",
};

/** Pick a tool price and see what the default caps would do with it. */
export function CapSimulator() {
  const [price, setPrice] = useState(0.01);
  const outcome = capOutcome(price);

  return (
    <div className="flex flex-col gap-2.5 border-t border-line pt-4">
      <p className="text-sm font-medium">What happens when a tool costs</p>
      <ChipGroup
        label="Tool price"
        value={price}
        onChange={setPrice}
        options={samplePrices.map((value) => ({
          value,
          label: money(value),
        }))}
        mono
      />
      <div
        aria-live="polite"
        className="flex flex-col items-start gap-2 rounded-xl bg-surface-2 p-4"
      >
        <span key={outcome} className={`${badge[outcome]} pm-rise`}>
          {capOutcomeText[outcome].label}
        </span>
        <p className="text-sm leading-normal text-muted">
          {capOutcomeText[outcome].text}
        </p>
      </div>
    </div>
  );
}

"use client";

import { useId } from "react";

/** A slider with its value, and the total it produces underneath. */
export function RangeTotal({
  label,
  value,
  min,
  max,
  step,
  onChange,
  totalLabel,
  total,
  popKey,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  totalLabel: string;
  total: string;
  /** The total pops when this changes (not on every slider tick). */
  popKey?: string | number;
}) {
  const id = useId();
  return (
    <>
      <div className="flex flex-col gap-0.5">
        <label
          htmlFor={id}
          className="flex justify-between gap-3 text-13 text-muted"
        >
          <span>{label}</span>
          <span className="font-mono text-ink">
            {value.toLocaleString("en-US")}
          </span>
        </label>
        <input
          id={id}
          type="range"
          className="pm-range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3.5">
        <span className="text-sm text-muted">{totalLabel}</span>
        <output
          key={popKey}
          htmlFor={id}
          className="pm-pop font-head text-3xl font-semibold tracking-tight"
        >
          {total}
        </output>
      </div>
    </>
  );
}

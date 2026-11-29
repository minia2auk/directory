"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";

type Option = { id: string; label: string; command: string; hint: string };

/** The hero's "start here" command. Shows tabs only when there are several. */
export function HeroInstall({ options }: { options: Option[] }) {
  const [active, setActive] = useState(options[0].id);
  const current = options.find((option) => option.id === active) ?? options[0];

  return (
    <div className="flex max-w-[560px] flex-col gap-2.5">
      {options.length > 1 ? (
        <div
          role="group"
          aria-label="How to start"
          className="flex flex-wrap gap-2"
        >
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className="pm-chip"
              aria-pressed={option.id === current.id}
              onClick={() => setActive(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex items-center gap-3 rounded-xl border border-line-2 bg-surface py-1.5 pl-4 pr-1.5">
        <span aria-hidden="true" className="font-mono text-sm text-accent">
          $
        </span>
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm">
          {current.command}
        </code>
        <CopyButton text={current.command} className="pm-btn pm-btn-primary" />
      </div>
      <p className="text-[13px] leading-normal text-faint">{current.hint}</p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { ChipGroup } from "@/components/ui/ChipGroup";

type Option = { id: string; label: string; command: string; hint: string };

/** The hero's "start here" command. Shows tabs only when there are several. */
export function HeroInstall({ options }: { options: Option[] }) {
  const [active, setActive] = useState(options[0].id);
  const current = options.find((option) => option.id === active) ?? options[0];

  return (
    <div className="flex max-w-[560px] flex-col gap-2.5">
      {options.length > 1 ? (
        <ChipGroup
          label="How to start"
          value={current.id}
          onChange={setActive}
          options={options.map((option) => ({
            value: option.id,
            label: option.label,
          }))}
        />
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
      <p className="text-13 leading-normal text-faint">{current.hint}</p>
    </div>
  );
}

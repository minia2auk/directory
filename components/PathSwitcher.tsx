"use client";

import { useState } from "react";
import { ChipGroup } from "@/components/ui/ChipGroup";

/**
 * Switches between two server-rendered step lists on the Connect page. The
 * lists themselves are passed in, so their text is not shipped as JavaScript.
 */
export function PathSwitcher({
  manual,
  agent,
}: {
  manual: React.ReactNode;
  agent: React.ReactNode;
}) {
  const [path, setPath] = useState<"manual" | "agent">("manual");

  return (
    <div className="flex flex-col gap-8">
      <ChipGroup
        label="Choose a setup path"
        value={path}
        onChange={setPath}
        options={[
          { value: "manual", label: "Set it up yourself" },
          { value: "agent", label: "Let your agent do it" },
        ]}
      />
      {path === "manual" ? manual : agent}
    </div>
  );
}

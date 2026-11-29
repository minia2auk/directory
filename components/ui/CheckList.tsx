import { Check } from "@/components/icons";

/** A list of statements, each with a check mark. */
export function CheckList({
  items,
  className = "",
  animated = false,
}: {
  items: React.ReactNode[];
  className?: string;
  /** Tick the items in one after another, like a test run. */
  animated?: boolean;
}) {
  return (
    <ul className={`${animated ? "pm-run" : ""} ${className}`}>
      {items.map((item, index) => (
        <li
          key={index}
          className="flex gap-3"
          style={
            animated ? ({ "--i": index } as React.CSSProperties) : undefined
          }
        >
          <Check className="mt-0.5 flex-none text-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

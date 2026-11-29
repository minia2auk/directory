import { ArrowRight } from "@/components/icons";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { Step } from "@/lib/content/types";

/** Numbered steps as a row of cards. The last step is the one to act on. */
export function StepCards({
  steps,
  surface = "surface",
}: {
  steps: Step[];
  /** Which background the cards sit on, so they contrast with the section. */
  surface?: "surface" | "bg";
}) {
  return (
    <ol className="pm-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className={`pm-card flex min-w-0 flex-col gap-3 p-5.5 ${surface === "bg" ? "bg-bg" : ""}`}
        >
          <span
            className={`font-mono text-13 ${index === steps.length - 1 ? "text-accent" : "text-faint"}`}
          >
            0{index + 1}
          </span>
          <h3 className="pm-h3 text-xl">{step.title}</h3>
          <p className="text-sm leading-relaxed text-muted">{step.body}</p>
          {step.code ? (
            <pre className="pm-code mt-auto whitespace-pre-wrap break-words px-3.5 py-3">
              {step.code}
            </pre>
          ) : null}
          {step.link ? (
            <ExternalLink
              href={step.link.href}
              className="pm-arrow mt-auto text-sm"
            >
              {step.link.label}
              <ArrowRight />
            </ExternalLink>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

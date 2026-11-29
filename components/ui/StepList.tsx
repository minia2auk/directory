import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { ArrowRight } from "@/components/icons";
import type { Step } from "@/lib/content/types";

/** Numbered steps down the page, each with its command or config. */
export function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="pm-stagger flex flex-col gap-9">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={step.title} className="flex gap-4.5">
            <span
              aria-hidden="true"
              className={`inline-flex size-9 flex-none items-center justify-center rounded-full font-mono text-13 ${
                last
                  ? "bg-brand font-medium text-brand-ink"
                  : "border border-line-2 text-muted"
              }`}
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <h2 className="pm-h3 mt-1 text-xl">{step.title}</h2>
              <p className="text-15 leading-relaxed text-muted">{step.body}</p>
              {step.code ? (
                <pre
                  className={`pm-code ${step.lang === "text" ? "whitespace-pre-wrap" : ""}`}
                >
                  {step.code}
                </pre>
              ) : null}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {step.code && step.copy ? (
                  <CopyButton text={step.code} />
                ) : null}
                {step.link ? (
                  <Link href={step.link.href} className="pm-arrow text-sm">
                    {step.link.label}
                    <ArrowRight />
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

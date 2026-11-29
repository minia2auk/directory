import type { Metadata } from "next";
import { ListingBuilder } from "../../components/ListingBuilder";
import { chains } from "../../components/chains";
import { Check } from "../../components/icons";

export const metadata: Metadata = {
  title: "Submit your paid MCP server",
  description:
    "List your x402 MCP server in the PaidMCP directory with one pull request. Build your directory.json entry here and see what CI checks.",
  alternates: {
    canonical: "/submit",
    types: { "text/markdown": "/submit.md" },
  },
};

const before = [
  "A working HTTPS endpoint that serves MCP at /mcp.",
  "An unpaid call returns a valid x402 payment request.",
  "A README with setup steps and pricing details.",
  "Sensible per-call pricing, listed for paid tools only.",
  "A maintainer contact in the PR and in your README.",
];

const ci = [
  {
    name: "validate:data",
    body: "The listing rules: fields, chains, tags, tool limits and id.",
  },
  {
    name: "check:endpoints",
    body: "Connects to your server, matches every listed tool and confirms it really reads payments.",
  },
  {
    name: "format:check and build",
    body: "Prettier formatting and a full production build of the site.",
  },
];

export default function SubmitPage() {
  // The build date, so a copied entry carries a valid addedAt.
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main>
      <section className="pm-dots border-b border-line">
        <div className="pm-wrap pm-stagger flex flex-col gap-5 pb-[clamp(32px,5vw,60px)] pt-[clamp(36px,6vw,72px)]">
          <p className="pm-eyebrow text-muted">Submit a listing</p>
          <h1 className="pm-h1 max-w-[16ch] text-[clamp(2.125rem,4.8vw,3.75rem)]">
            List your MCP in <span className="pm-hl">one pull request.</span>
          </h1>
          <p className="max-w-[58ch] text-[clamp(1rem,1.5vw,1.125rem)] leading-relaxed text-muted">
            Fill in the form, copy the entry into directory.json and open a PR.
            CI connects to your endpoint and tells you exactly what to fix.
          </p>
        </div>
      </section>

      <ListingBuilder chains={chains} today={today} />

      <section className="border-t border-line py-[clamp(32px,5vw,60px)]">
        <div className="pm-wrap grid gap-5 lg:grid-cols-2">
          <div className="pm-card flex flex-col gap-4 p-[clamp(22px,3vw,32px)]">
            <h2 className="pm-h3 text-[22px]">Before you submit</h2>
            <ul className="flex flex-col gap-3 text-[15px] text-muted">
              {before.map((item) => (
                <li key={item} className="flex gap-3">
                  <Check className="mt-[3px] flex-none text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pm-card flex flex-col gap-4 p-[clamp(22px,3vw,32px)]">
            <h2 className="pm-h3 text-[22px]">What CI runs on your PR</h2>
            <dl className="flex flex-col gap-3.5 text-sm leading-normal">
              {ci.map((item) => (
                <div key={item.name} className="flex flex-col gap-0.5">
                  <dt className="font-mono text-[13px] font-medium">
                    {item.name}
                  </dt>
                  <dd className="text-muted">{item.body}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-line pt-3.5 text-[13px] leading-normal text-faint">
              After merge, every listing is re-checked daily. Listings whose
              endpoint stops responding may be removed.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

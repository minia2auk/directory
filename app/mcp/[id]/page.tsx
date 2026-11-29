import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "../../../components/JsonLd";
import { ServerLive } from "../../../components/ServerLive";
import {
  connectCommand,
  formatDate,
  getMcp,
  isLive,
  managedConfig,
  mcps,
  nativeConfig,
  payLabel,
  priceRange,
  relatedMcps,
} from "../../../components/directory";
import { SITE_URL } from "../../../components/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return mcps.map((mcp) => ({ id: mcp.id }));
}

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const mcp = getMcp(id);
  if (!mcp) {
    return { title: "MCP not found" };
  }

  const title = `${mcp.name}: paid MCP server, ${priceRange(mcp.tools)} per call`;
  const description = `${mcp.tagline}. ${mcp.tools.length} paid ${mcp.tools.length === 1 ? "tool" : "tools"}, pay per call with ${payLabel(mcp)} over x402.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/mcp/${mcp.id}`,
      types: { "text/markdown": `/mcp/${mcp.id}.md` },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/mcp/${mcp.id}`,
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function McpDetailPage({ params }: PageProps) {
  const { id } = await params;
  const mcp = getMcp(id);
  if (!mcp) notFound();

  const live = isLive(mcp);
  const listed = formatDate(mcp.addedAt);
  const prices = mcp.tools.map((tool) => tool.priceUsdt);
  const facts = [
    { label: "Pay with", value: payLabel(mcp) },
    { label: "Price per call", value: priceRange(mcp.tools) },
    { label: "Paid tools", value: String(mcp.tools.length) },
    { label: "Author", value: mcp.author },
    ...(listed ? [{ label: "Listed", value: listed }] : []),
  ];

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: mcp.name,
          description: mcp.description,
          url: `${SITE_URL}/mcp/${mcp.id}`,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Any",
          author: { "@type": "Organization", name: mcp.author },
          codeRepository: mcp.github,
          keywords: mcp.tags.join(", "),
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "USD",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: mcp.tools.length,
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Directory",
              item: SITE_URL,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: mcp.name,
              item: `${SITE_URL}/mcp/${mcp.id}`,
            },
          ],
        }}
      />

      <section className="pm-dots relative overflow-hidden border-b border-line">
        <span className="pm-beam" aria-hidden="true" />
        <div className="pm-wrap pm-stagger flex flex-col gap-[18px] pb-[clamp(28px,4vw,48px)] pt-[clamp(24px,4vw,44px)]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-[13px] text-faint"
          >
            <Link href="/" className="pm-link">
              Directory
            </Link>
            <span aria-hidden="true">/</span>
            <span>{mcp.id}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1 className="pm-h1 text-[clamp(2rem,4.4vw,3.25rem)]">
              {mcp.name}
            </h1>
            <span className={live ? "pm-badge pm-badge-live" : "pm-badge"}>
              {live ? <span className="pm-live" aria-hidden="true" /> : null}
              {live ? "Live" : "Example"}
            </span>
            {mcp.trialSupported ? (
              <span className="pm-badge">Free testnet trial</span>
            ) : null}
          </div>
          <p className="max-w-[70ch] text-[clamp(0.9375rem,1.4vw,1.0625rem)] leading-relaxed text-muted">
            {mcp.description}
          </p>
          <div className="flex max-w-[760px] flex-wrap items-center gap-x-7 gap-y-2 rounded-xl border border-line bg-surface px-[18px] py-3.5">
            <div className="flex items-center gap-3">
              <span className="pm-eq" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </span>
              <span className="text-sm font-medium">
                Endpoint checked daily
              </span>
            </div>
            <span className="min-w-0 break-all font-mono text-[13px] text-faint">
              {mcp.endpoint}
            </span>
          </div>
          <dl className="flex flex-wrap gap-x-9 gap-y-3 text-sm">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-0.5">
                <dt className="pm-eyebrow tracking-[0.06em] text-faint">
                  {fact.label}
                </dt>
                <dd className="font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
            <a href="#connect" className="pm-btn pm-btn-primary">
              Connect this server
            </a>
            <a
              href={mcp.github}
              className="pm-btn"
              target="_blank"
              rel="noopener noreferrer"
            >
              View source on GitHub
            </a>
          </div>
          <ul aria-label="Tags" className="flex flex-wrap gap-2">
            {mcp.tags.map((tag) => (
              <li key={tag} className="pm-badge">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-[clamp(32px,5vw,56px)]">
        <ServerLive
          tools={mcp.tools}
          pay={payLabel(mcp)}
          snippets={{
            managed: managedConfig(mcp),
            native: nativeConfig(mcp),
            cli: connectCommand(mcp),
          }}
        />
      </section>

      <section className="border-t border-line bg-surface py-[clamp(32px,5vw,56px)]">
        <div className="pm-wrap flex flex-col gap-5">
          <h2 className="pm-h3 text-[clamp(1.375rem,2.4vw,1.75rem)]">
            More servers like this
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {relatedMcps(mcp).map((other) => (
              <article
                key={other.id}
                className="pm-card pm-card-hover flex flex-col gap-2.5 bg-bg p-[22px]"
              >
                <h3 className="pm-h3 text-lg">
                  <Link
                    href={`/mcp/${other.id}`}
                    className="pm-cardlink transition-colors"
                  >
                    {other.name}
                  </Link>
                </h3>
                <p className="text-sm text-muted">{other.tagline}</p>
                <span className="mt-auto font-mono text-xs text-faint">
                  {other.tools.length}{" "}
                  {other.tools.length === 1 ? "tool" : "tools"},{" "}
                  {priceRange(other.tools)} per call
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

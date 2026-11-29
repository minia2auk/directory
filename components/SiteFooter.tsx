import Link from "next/link";
import { GITHUB } from "./site";

const label = "pm-eyebrow mb-1 text-faint";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="pm-wrap flex flex-col gap-8 pb-8 pt-12">
        <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2.5">
            <span className="font-head text-lg font-bold">paidmcp</span>
            <p className="max-w-[30ch] text-sm leading-relaxed text-muted">
              The open directory of MCP servers that charge per call over x402.
            </p>
          </div>
          <nav aria-label="Directory" className="flex flex-col">
            <span className={label}>Directory</span>
            <Link href="/" className="pm-footlink">
              Browse servers
            </Link>
            <Link href="/connect" className="pm-footlink">
              Connect and pay
            </Link>
            <Link href="/build" className="pm-footlink">
              Build a server
            </Link>
            <Link href="/submit" className="pm-footlink">
              Submit a listing
            </Link>
          </nav>
          <nav aria-label="For agents" className="flex flex-col">
            <span className={label}>For agents</span>
            <a href="/llms.txt" className="pm-footlink">
              llms.txt
            </a>
            <a href="/llms-full.txt" className="pm-footlink">
              llms-full.txt
            </a>
            <a href="/directory.json" className="pm-footlink">
              directory.json
            </a>
          </nav>
          <nav aria-label="Open source" className="flex flex-col">
            <span className={label}>Open source</span>
            <a href={GITHUB.template} className="pm-footlink">
              Server template
            </a>
            <a href={GITHUB.client} className="pm-footlink">
              paidmcp-client
            </a>
            <a href={GITHUB.examples} className="pm-footlink">
              Examples
            </a>
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-line pt-5 text-[13px] text-faint">
          <span>MIT licensed. Listings are maintained by their authors.</span>
          <span className="font-mono">built on x402</span>
        </div>
      </div>
    </footer>
  );
}

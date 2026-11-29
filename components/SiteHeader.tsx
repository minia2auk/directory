"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Close, Menu } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { GITHUB } from "@/lib/site";

const links = [
  { href: "/", label: "Browse" },
  { href: "/connect", label: "Connect" },
  { href: "/build", label: "Build" },
];

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/" || pathname.startsWith("/mcp/");
  return pathname.startsWith(href);
}

/** The site's links, shared by the desktop bar and the phone menu. */
function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="pm-navlink"
          aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
          onClick={onNavigate}
        >
          {link.label}
        </Link>
      ))}
      <ExternalLink href={GITHUB.org} className="pm-navlink">
        GitHub
      </ExternalLink>
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="border-b border-line">
      <div className="pm-wrap flex min-h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-ink"
          onClick={close}
        >
          <Logo />
          <span className="font-head text-lg font-bold tracking-tight">
            paidmcp
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/submit"
            className="pm-btn pm-btn-primary hidden md:inline-flex"
          >
            List your MCP
          </Link>
          <button
            type="button"
            className="pm-icon-btn md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <Close size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="pm-wrap pm-rise flex flex-col border-t border-line py-3 md:hidden"
        >
          <NavLinks onNavigate={close} />
          <Link
            href="/submit"
            className="pm-btn pm-btn-primary mt-2"
            onClick={close}
          >
            List your MCP
          </Link>
        </nav>
      ) : null}
    </header>
  );
}

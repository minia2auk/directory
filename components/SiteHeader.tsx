"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Close, Contrast, Logo, Menu } from "./icons";
import { GITHUB } from "./site";

const links = [
  { href: "/", label: "Browse" },
  { href: "/connect", label: "Connect" },
  { href: "/build", label: "Build" },
];

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/" || pathname.startsWith("/mcp/");
  return pathname.startsWith(href);
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private mode: the choice just lasts for this page view.
  }
}

export function SiteHeader() {
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <header className="border-b border-line">
      <div className="pm-wrap flex min-h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-ink"
        >
          <Logo />
          <span className="font-head text-lg font-bold tracking-tight">
            paidmcp
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="pm-navlink"
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={GITHUB.org}
            className="pm-navlink"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="pm-icon-btn"
            aria-label="Switch between dark and light"
            onClick={toggleTheme}
          >
            <Contrast size={20} />
          </button>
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
            onClick={() => setOpenOn(open ? null : pathname)}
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
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="pm-navlink"
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={GITHUB.org}
            className="pm-navlink"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <Link href="/submit" className="pm-btn pm-btn-primary mt-2">
            List your MCP
          </Link>
        </nav>
      ) : null}
    </header>
  );
}

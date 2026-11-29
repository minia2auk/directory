import { brand } from "./brand";

/**
 * Dark and light themes. <html data-theme> selects the token set in
 * app/globals.css. The choice follows the system setting until the visitor
 * uses the toggle, and is then remembered.
 */

export type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
const background: Record<Theme, string> = {
  dark: brand.darkBg,
  light: brand.lightBg,
};

/** Applies a theme chosen with the toggle and remembers it. */
export function chooseTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", background[theme]));
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Private mode: the choice just lasts for this page view.
  }
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/**
 * Runs in <head> before first paint, so the page never flashes the wrong
 * theme. Inline because it must run before any bundle loads; it is a constant
 * string, so a CSP can allow it by hash.
 */
export const themeInitScript = `(function () {
  var theme;
  try { theme = localStorage.getItem(${JSON.stringify(STORAGE_KEY)}); } catch (e) {}
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  document.documentElement.dataset.theme = theme;
})();`;

/** theme-color for the browser chrome, before any toggle. */
export const themeColors = [
  { media: "(prefers-color-scheme: dark)", color: background.dark },
  { media: "(prefers-color-scheme: light)", color: background.light },
];

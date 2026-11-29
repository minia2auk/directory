"use client";

import { Contrast } from "@/components/icons";
import { chooseTheme, currentTheme } from "@/lib/theme";

export function ThemeToggle() {
  return (
    <button
      type="button"
      className="pm-icon-btn"
      aria-label="Switch between dark and light"
      onClick={() => chooseTheme(currentTheme() === "light" ? "dark" : "light")}
    >
      <Contrast size={20} />
    </button>
  );
}

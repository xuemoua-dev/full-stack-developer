"use client";

import { Icon } from "@/components/ui/icon";
import { roundButton } from "@/components/ui/round-button";
import { useTheme } from "@/hooks/use-theme";
import type { Theme } from "@/lib/theme";

/** Shows the theme that a click brings: a sun on the dark page, a moon on the light one. */
export function ThemeToggle({ labels }: { labels: Record<Theme, string> }) {
  const { theme, toggleTheme } = useTheme();
  const label = labels[theme === "dark" ? "light" : "dark"];

  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className={roundButton}>
      {/* CSS picks the icon, so the right one is there before React starts. */}
      <Icon name="sun" className="size-5.5 light:hidden" />
      <Icon name="moon" className="hidden size-5.5 light:block" />
    </button>
  );
}

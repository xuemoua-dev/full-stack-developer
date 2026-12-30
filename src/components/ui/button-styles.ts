import { cn } from "@/utils/cn";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 font-semibold transition-[background-color,border-color,color,box-shadow,translate] duration-200 ease-settle active:translate-y-px";

const variants = {
  primary: "bg-accent text-on-accent shadow-raise hover:bg-accent-strong",
  secondary: "border border-ink/25 text-ink hover:border-ink/60 hover:bg-ink/5",
  /** For the tinted panels. */
  onPanel: "bg-on-panel text-panel hover:bg-on-panel-soft",
  onPanelQuiet: "border border-on-panel/30 text-on-panel hover:border-on-panel/70 hover:bg-on-panel/10",
} as const;

export function buttonStyles(variant: keyof typeof variants, className?: string) {
  return cn(base, variants[variant], className);
}

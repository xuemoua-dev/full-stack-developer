import { brandPaths, officeMark } from "@/components/ui/brand-paths";
import { cn } from "@/utils/cn";

/** Technologies without a free brand mark show drawn letters or shapes. */
export function TechIcon({ name, className }: { name: string; className?: string }) {
  const path = brandPaths[name];
  const classes = cn("size-7 shrink-0", className);

  if (path) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={classes}>
        <path d={path} />
      </svg>
    );
  }

  if (name === "Microsoft Office") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={classes}>
        <path d={officeMark} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={classes}>
      <rect width="24" height="24" rx="5" fill="currentColor" />
      <text
        x="12"
        y="16.2"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        className="fill-raised font-sans"
      >
        {name === "VB.NET" ? "VB" : name.slice(0, 2)}
      </text>
    </svg>
  );
}

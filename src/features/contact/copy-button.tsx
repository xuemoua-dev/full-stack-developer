"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <>
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => setCopied(true), () => setCopied(false));
      }}
      aria-label={label}
      title={label}
      className="grid size-11 shrink-0 place-items-center rounded-control text-soft transition-colors hover:bg-ink/5 hover:text-ink"
    >
      <Icon name={copied ? "check" : "copy"} className={copied ? "text-accent" : undefined} />
    </button>
    <span role="status" className="sr-only">{copied ? done : ""}</span>
    </>
  );
}

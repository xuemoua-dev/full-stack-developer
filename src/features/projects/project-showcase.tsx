"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/utils/cn";

type ShowcaseItem = { id: string; title: string; client: string; visual: ReactNode; text: ReactNode };

/**
 * On large screens one project is open and the others wait beside it as narrow
 * columns, turned towards it. On small screens every project is open.
 */
export function ProjectShowcase({ items }: { items: readonly ShowcaseItem[] }) {
  const [selected, setSelected] = useState(0);

  // Closed columns get narrower after the fourth project, so that the open one
  // keeps its width.
  const closed = items.length - 1;
  const column = Math.min(6.5, 19.5 / Math.max(closed, 1));
  const sizes = { "--column": `${column}rem`, "--closed": `${closed * (column + 1)}rem` } as CSSProperties;

  return (
    <ul
      style={sizes}
      className="@container flex flex-col gap-4 lg:h-[34rem] lg:flex-row lg:perspective-[1500px]"
    >
      {items.map((item, index) => {
        const open = index === selected;
        return (
          <li
            key={item.id}
            className={cn(
              "relative overflow-hidden rounded-panel border bg-raised transition-[flex-grow,border-color,background-color,transform] duration-700 ease-settle lg:min-w-0 lg:basis-(--column)",
              open
                ? "border-line lg:grow lg:border-activity/70"
                : "border-line hover:border-accent/60 hover:bg-panel lg:grow-0",
              !open && (index < selected ? "lg:rotate-y-[16deg]" : "lg:rotate-y-[-16deg]"),
            )}
          >
            <div className="relative h-72 sm:h-96 lg:absolute lg:inset-0 lg:h-auto">{item.visual}</div>

            <div
              id={item.id}
              className={cn(
                "relative p-6 pt-2 sm:p-8 sm:pt-2 lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[calc((100cqw-var(--closed))*0.5)] lg:flex-col lg:justify-center lg:p-10 lg:pr-0",
                "lg:transition-[opacity,visibility,translate] lg:ease-settle",
                open ? "lg:delay-200 lg:duration-500" : "lg:invisible lg:-translate-x-6 lg:opacity-0 lg:duration-200",
              )}
            >
              {item.text}
            </div>

            <button
              type="button"
              aria-expanded={open}
              aria-controls={item.id}
              aria-label={item.title}
              onClick={() => setSelected(index)}
              className={cn(
                "absolute inset-0 hidden rounded-panel -outline-offset-4 lg:block",
                open && "pointer-events-none",
              )}
            >
              <span
                className={cn(
                  "absolute inset-x-0 bottom-7 flex justify-center transition-opacity duration-300",
                  open && "opacity-0",
                )}
              >
                <span className="rotate-180 whitespace-nowrap font-display text-lg font-semibold tracking-tight [writing-mode:vertical-rl]">
                  {item.client}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

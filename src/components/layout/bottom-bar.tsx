"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { sections, type SectionId } from "@/data/navigation";
import { sectionPath, type Lang } from "@/i18n/lang";
import type { UiText } from "@/i18n/text";
import { cn } from "@/utils/cn";

const tabClass =
  "flex h-14 w-full flex-col items-center justify-center gap-0.5 rounded-control text-[0.8125rem] font-medium leading-tight transition-colors duration-200 ease-settle active:bg-ink/10";

/** Main menu on phones and tablets. The header holds it from 1024 px up. */
export function BottomBar({ lang, active, nav }: { lang: Lang; active: SectionId | null; nav: UiText["nav"] }) {
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // A section with a short name is a tab. The others open from "More".
  const tabs = sections.filter(({ id }) => nav.bar[id]);
  const moreSections = sections.filter(({ id }) => !nav.bar[id]);
  const inMore = moreSections.some(({ id }) => id === active);

  return (
    <nav
      aria-label={nav.main}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-tile border border-line bg-glass p-1 shadow-raise backdrop-blur-xl backdrop-saturate-150 lg:hidden"
    >
      <ul className="grid grid-cols-5 gap-0.5">
        {tabs.map(({ id, icon }) => (
          <li key={id}>
            <Link
              href={sectionPath(lang, id)}
              aria-current={active === id ? "location" : undefined}
              className={cn(tabClass, active === id ? "bg-accent/12 text-accent" : "text-soft hover:text-ink")}
            >
              <Icon name={icon} className="size-5.5" />
              {nav.bar[id]}
            </Link>
          </li>
        ))}
        <li>
          <button
            type="button"
            popoverTarget="more-sections"
            className={cn(
              tabClass,
              inMore ? "bg-accent/12 text-accent" : open ? "bg-ink/10 text-ink" : "text-soft hover:text-ink",
            )}
          >
            <Icon name={open ? "close" : "more"} className="size-5.5" />
            {nav.more}
          </button>
          {/* A popover closes on Escape and on a tap outside without extra code. */}
          <div
            ref={menu}
            id="more-sections"
            popover="auto"
            onToggle={(event) => setOpen(event.newState === "open")}
            className="inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] top-auto mx-auto hidden w-auto max-w-md rounded-tile border border-line bg-raised p-1.5 text-ink shadow-raise transition-[opacity,translate] duration-200 ease-settle open:block starting:open:translate-y-2 starting:open:opacity-0 lg:open:hidden"
          >
            <ul>
              {moreSections.map(({ id, icon }) => (
                <li key={id}>
                  <Link
                    href={sectionPath(lang, id)}
                    onClick={() => menu.current?.hidePopover()}
                    aria-current={active === id ? "location" : undefined}
                    className={cn(
                      "flex min-h-13 items-center gap-3 rounded-control px-4 text-lg font-medium transition-colors active:bg-ink/10",
                      active === id ? "bg-accent/12 text-accent" : "hover:bg-ink/5",
                    )}
                  >
                    <Icon name={icon} />
                    {nav.sections[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </li>
      </ul>
    </nav>
  );
}

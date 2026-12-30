"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BottomBar } from "@/components/layout/bottom-bar";
import { Flag } from "@/components/ui/flag";
import { Icon } from "@/components/ui/icon";
import { roundButton } from "@/components/ui/round-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { sections } from "@/data/navigation";
import { useActiveSection } from "@/hooks/use-active-section";
import { cvPdfPath, otherLang, pagePath, sectionPath, switchToLang, type Lang } from "@/i18n/lang";
import type { UiText } from "@/i18n/text";
import { cn } from "@/utils/cn";

type SiteHeaderProps = { lang: Lang; name: string; cvFileName: string; cvLabel: string; nav: UiText["nav"] };

/** The top bar, and the bottom bar that carries the menu on small screens. */
export function SiteHeader({ lang, name, cvFileName, cvLabel, nav }: SiteHeaderProps) {
  const path = usePathname();
  const active = useActiveSection(path === pagePath(lang));

  // The same page, and the same section of it, in the other language.
  const other = otherLang(lang);
  const onCv = path === pagePath(lang, "cv");
  const otherPage = active ? sectionPath(other, active) : pagePath(other, onCv ? "cv" : "");

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-20 px-3 sm:top-4 sm:px-8">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-1.5 rounded-tile border border-line bg-glass pl-4 pr-1.5 shadow-raise backdrop-blur-xl backdrop-saturate-150 max-[22rem]:gap-1 max-[22rem]:pl-3 sm:gap-2 sm:pl-5">
          <Link
            href={pagePath(lang)}
            className="mr-auto truncate font-display text-[1.0625rem] font-semibold tracking-tight max-[22rem]:text-[0.9375rem]"
          >
            {name}
          </Link>
          <nav aria-label={nav.main} className="hidden lg:block">
            <ul className="flex text-[0.9375rem] font-medium">
              {sections.map(({ id }) => (
                <li key={id}>
                  <Link
                    href={sectionPath(lang, id)}
                    aria-current={active === id ? "location" : undefined}
                    className={cn(
                      "flex min-h-9 items-center whitespace-nowrap rounded-full px-2.5 transition-colors duration-300 ease-settle xl:px-3",
                      active === id ? "bg-accent/12 text-accent" : "text-soft hover:text-ink",
                    )}
                  >
                    {nav.sections[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* Each language has its own document, so this is a full page load. */}
          <a
            href={otherPage}
            lang={other}
            hrefLang={other}
            aria-label={switchToLang[other]}
            title={switchToLang[other]}
            className={roundButton}
          >
            <Flag lang={other} className="size-6.5" />
          </a>
          <ThemeToggle labels={nav.useTheme} />
          <a
            href={cvPdfPath(lang)}
            download={cvFileName}
            aria-label={cvLabel}
            className="flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control bg-ink px-3.5 max-[22rem]:px-2.5 text-[0.9375rem] font-semibold text-paper transition-colors hover:bg-ink/85"
          >
            <Icon name="download" className="size-4 max-sm:hidden" />
            CV
          </a>
        </div>
      </header>
      <BottomBar lang={lang} active={active} nav={nav} />
    </>
  );
}

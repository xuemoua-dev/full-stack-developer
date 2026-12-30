import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getSite } from "@/lib/site";

/** Menu, page and footer around every public page. The admin page has its own frame. */
export function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { fullName, cvFileName } = getSite(lang);
  const { nav, cv } = getText(lang);

  return (
    <>
      <SiteHeader lang={lang} name={fullName} cvFileName={cvFileName} cvLabel={cv.download} nav={nav} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <SiteFooter lang={lang} />
    </>
  );
}

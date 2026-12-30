import type { ReactNode } from "react";
import { Hanken_Grotesk, Host_Grotesk, Noto_Sans_Lao } from "next/font/google";
import { ThemeScript } from "@/components/layout/theme-script";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import "@/app/globals.css";

const display = Host_Grotesk({ subsets: ["latin"], variable: "--font-host" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });
const lao = Noto_Sans_Lao({ subsets: ["lao"], variable: "--font-noto-lao" });

/** The outer frame of every page. Each language has its own layout file, so it can set `lang`. */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      // ThemeScript adds data-theme before React starts.
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${lao.variable}`}
    >
      <body>
        <ThemeScript />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-30 focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        >
          {getText(lang).skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}

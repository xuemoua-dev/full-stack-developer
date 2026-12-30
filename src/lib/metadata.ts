import type { Metadata, Viewport } from "next";
import { alternatesOf, pagePath, type Lang } from "@/i18n/lang";
import { fill, getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { getSite } from "@/lib/site";

export const siteViewport: Viewport = {
  // ThemeScript sets the colour of the browser bar.
  colorScheme: "dark light",
};

export function siteMetadata(lang: Lang): Metadata {
  const { person } = getPortfolio(lang);
  const { url, fullName, title, description } = getSite(lang);

  return {
    metadataBase: new URL(url),
    title: { default: title, template: `%s | ${fullName}` },
    description,
    authors: [{ name: fullName }],
    creator: fullName,
    alternates: { canonical: pagePath(lang), languages: alternatesOf() },
    openGraph: {
      type: "profile",
      firstName: person.firstName,
      lastName: person.lastName,
      url: pagePath(lang),
      siteName: fullName,
      title,
      description,
      locale: lang === "lo" ? "lo_LA" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function cvMetadata(lang: Lang): Metadata {
  const { fullName } = getSite(lang);
  const { pageTitle, description: template } = getText(lang).cv;
  const description = fill(template, { name: fullName });
  const url = pagePath(lang, "cv");

  return {
    title: pageTitle,
    description,
    alternates: { canonical: url, languages: alternatesOf("cv") },
    openGraph: { url, title: `${pageTitle} | ${fullName}`, description },
  };
}

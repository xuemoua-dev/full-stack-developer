import type { Lang } from "@/i18n/lang";
import { getPortfolio } from "@/lib/content/store";

/** Names and addresses that several pages share. */
export function getSite(lang: Lang) {
  const { person, siteDescription } = getPortfolio(lang);
  const fullName = `${person.firstName} ${person.lastName}`;
  const latin = getPortfolio("en").person;

  return {
    url: new URL(process.env.SITE_URL || person.website).origin,
    fullName,
    // The name goes into a response header, so it keeps to plain characters.
    cvFileName: `${`${latin.firstName}-${latin.lastName}`.replace(/[^\w-]+/g, "-")}-CV${lang === "lo" ? "-Lao" : ""}.pdf`,
    title: `${fullName} | ${person.title}`,
    description: siteDescription,
  };
}

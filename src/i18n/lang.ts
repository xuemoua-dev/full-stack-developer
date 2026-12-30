/** Lao is the main language. English has the same pages under /en. */
export const langs = ["lo", "en"] as const;
export type Lang = (typeof langs)[number];

/** One text in both languages, as the content file stores it. */
export type Localized = Record<Lang, string>;

export const otherLang = (lang: Lang): Lang => (lang === "lo" ? "en" : "lo");

/** Each label is in its own language, for people who cannot read the other one. */
export const switchToLang: Record<Lang, string> = { lo: "ອ່ານເປັນພາສາລາວ", en: "Read in English" };

export type PageName = "" | "cv";

export function pagePath(lang: Lang, page: PageName = ""): string {
  if (lang === "lo") return `/${page}`;
  return page ? `/en/${page}` : "/en";
}

export const sectionPath = (lang: Lang, id: string) => `${pagePath(lang)}#${id}`;
export const cvPdfPath = (lang: Lang) => `/api/cv/${lang}`;

/** Addresses of a page in every language, for search engines. */
export const alternatesOf = (page: PageName = "") => ({
  lo: pagePath("lo", page),
  en: pagePath("en", page),
  "x-default": pagePath("lo", page),
});

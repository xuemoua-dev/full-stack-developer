import type { Lang, Localized } from "@/i18n/lang";
import type { Portfolio, PortfolioContent } from "@/types/portfolio";

const isLocalized = (value: object): value is Localized => "lo" in value && "en" in value;

function pick(value: unknown, lang: Lang): unknown {
  if (Array.isArray(value)) return value.map((item) => pick(item, lang));
  if (typeof value !== "object" || value === null) return value;
  if (isLocalized(value)) return value[lang];
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, pick(item, lang)]));
}

/** The content as one language shows it. */
export const inLanguage = (content: PortfolioContent, lang: Lang) => pick(content, lang) as Portfolio;

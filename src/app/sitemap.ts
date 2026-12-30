import type { MetadataRoute } from "next";
import { alternatesOf, langs, pagePath } from "@/i18n/lang";
import { getSite } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const { url } = getSite("lo");

  return (["", "cv"] as const).flatMap((page) =>
    langs.map((lang) => ({
      url: `${url}${pagePath(lang, page)}`,
      priority: page === "" ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(Object.entries(alternatesOf(page)).map(([key, path]) => [key, `${url}${path}`])),
      },
    })),
  );
}

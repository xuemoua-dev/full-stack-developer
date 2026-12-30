import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";
import { pagePath, type Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";

export function MissingPage({ lang }: { lang: Lang }) {
  const { title, body, home } = getText(lang).notFound;
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 pt-40 sm:px-8 lg:pb-36 lg:pt-52">
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-soft">{body}</p>
      <Link href={pagePath(lang)} className={buttonStyles("primary", "mt-8")}>{home}</Link>
    </section>
  );
}

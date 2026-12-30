import { Section } from "@/components/ui/section";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { formatPeriod } from "@/utils/period";

export function Education({ lang }: { lang: Lang }) {
  return (
    <Section id="education" title={getText(lang).education.title} className="lg:pb-10">
      <div className="grid gap-4">
        {getPortfolio(lang).education.map((item, index) => (
          <article
            key={index}
            className="tile grid gap-6 p-6 sm:p-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-end"
          >
            <div>
              <h3 className="text-3xl leading-tight sm:text-4xl">{item.institution}</h3>
              <p className="mt-3 text-lg font-semibold">{item.degree}</p>
            </div>
            <div className="text-soft md:text-right">
              <p>{item.faculty}</p>
              <p>{item.department}</p>
              <p className="mt-2 text-ink">{formatPeriod(item.period, lang)}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

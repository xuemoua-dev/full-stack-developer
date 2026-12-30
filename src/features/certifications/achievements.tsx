import { Section } from "@/components/ui/section";
import { TileGrid } from "@/components/ui/tile-grid";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import type { Activity } from "@/types/portfolio";
import { cn } from "@/utils/cn";
import { formatPeriod } from "@/utils/period";

function ActivityTile({ lang, title, items }: { lang: Lang; title: string; items: readonly Activity[] }) {
  return (
    <div className="tile lean p-6 sm:p-8">
      <h3 className="mb-2 text-2xl">{title}</h3>
      <ul className="divide-y divide-line">
        {items.map((item, index) => (
          <li key={index} className="py-5 last:pb-0">
            <h4 className="text-lg font-semibold leading-snug">{item.title}</h4>
            <p className="mt-1 text-soft">{item.detail}</p>
            <p className="mt-1">{formatPeriod(item.period, lang)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Achievements({ lang }: { lang: Lang }) {
  const { training, volunteering } = getPortfolio(lang);
  const text = getText(lang).achievements;

  return (
    <Section id="achievements" title={text.title} className="lg:pt-14">
      <TileGrid
        className={cn(
          "grid gap-4",
          volunteering.length > 0 && "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
        )}
      >
        <ActivityTile lang={lang} title={text.training} items={training} />
        {volunteering.length > 0 && <ActivityTile lang={lang} title={text.volunteering} items={volunteering} />}
      </TileGrid>
    </Section>
  );
}

import { Timeline, TimelineItem } from "@/components/shared/timeline";
import { Section } from "@/components/ui/section";
import { TileGrid } from "@/components/ui/tile-grid";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import { CareerChart } from "@/features/experience/career-chart";

export function Experience({ lang }: { lang: Lang }) {
  return (
    <Section id="experience" title={getText(lang).experience.title}>
      <div className="mb-12 border-y border-line py-8 lg:mb-16"><CareerChart lang={lang} /></div>
      <TileGrid>
        <Timeline>
          {getPortfolio(lang).experience.map((job, index) => (
            <TimelineItem key={index} lang={lang} period={job.period} title={job.role} subtitle={job.company}>
              <p>{job.description}</p>
            </TimelineItem>
          ))}
        </Timeline>
      </TileGrid>
    </Section>
  );
}

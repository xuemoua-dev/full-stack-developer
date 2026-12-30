import type { ReactNode } from "react";
import type { Lang } from "@/i18n/lang";
import type { Period } from "@/types/portfolio";
import { formatPeriod } from "@/utils/period";

export function Timeline({ children }: { children: ReactNode }) {
  return (
    <div className="relative pl-7 sm:pl-10">
      <div aria-hidden="true" className="absolute bottom-0 left-1.25 top-0 w-0.5 bg-line sm:left-2">
        <div className="career-line h-full bg-linear-to-b from-accent to-activity" />
      </div>
      <ol className="space-y-4">{children}</ol>
    </div>
  );
}

type TimelineItemProps = {
  lang: Lang;
  period: Period;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export function TimelineItem({ lang, period, title, subtitle, children }: TimelineItemProps) {
  const isCurrent = period.end === "present";
  return (
    <li className="relative">
      <span
        aria-hidden="true"
        className="absolute -left-7 top-8 size-3 rounded-full bg-accent ring-4 ring-paper sm:-left-[2.3rem]"
      />
      <div className="rise">
        <article
          data-current={isCurrent || undefined}
          className="tile lean grid gap-x-10 gap-y-1 p-6 data-current:border-activity/70 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto]"
        >
          <h3 className="text-xl leading-snug sm:text-2xl">{title}</h3>
          <p className="text-activity md:row-start-1 md:col-start-2 md:pt-0.5">{formatPeriod(period, lang)}</p>
          {subtitle && <p className="font-semibold">{subtitle}</p>}
          <div className="mt-2 max-w-[62ch] text-soft md:col-span-2">{children}</div>
        </article>
      </div>
    </li>
  );
}

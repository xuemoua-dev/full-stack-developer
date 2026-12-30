import type { CSSProperties } from "react";
import type { Lang } from "@/i18n/lang";
import { getText } from "@/i18n/text";
import { getPortfolio } from "@/lib/content/store";
import type { Period } from "@/types/portfolio";
import { cn } from "@/utils/cn";
import { toMonthIndex } from "@/utils/period";

type Lane = { label: string; color: string; periods: Period[] };

/**
 * Last month to draw, exclusive. When the CV gives only the year a job ended,
 * the bar fades out up to the next entry in the lane or the end of that year.
 */
function barEnd(period: Period, lane: Period[], now: number): number {
  if (period.end === "present") return now;
  if (period.end.month) return toMonthIndex(period.end) + 1;

  const start = toMonthIndex(period.start);
  const laterStarts = lane.map((other) => toMonthIndex(other.start)).filter((month) => month > start);
  return Math.min(toMonthIndex({ year: period.end.year + 1 }), ...laterStarts);
}

function getLanes(lang: Lang): Lane[] {
  const { experience, education, training, volunteering } = getPortfolio(lang);
  const text = getText(lang).experience;
  const periods = (items: readonly { period: Period }[]) => items.map((item) => item.period);

  return [
    { label: text.work, color: "bg-accent", periods: periods(experience) },
    { label: text.study, color: "bg-study", periods: periods([...education, ...training]) },
    { label: text.volunteering, color: "bg-activity", periods: periods(volunteering) },
  ].filter((lane) => lane.periods.length > 0);
}

/**
 * Every dated entry in the CV on one scale. Decorative for screen readers: the
 * lists on the page carry the same dates as text.
 */
export function CareerChart({ lang }: { lang: Lang }) {
  const lanes = getLanes(lang);
  const starts = lanes.flatMap((lane) => lane.periods.map((period) => period.start.year));
  const firstYear = Math.min(...starts);
  const lastYear = new Date().getFullYear() + 1;
  const now = toMonthIndex({ year: new Date().getFullYear(), month: new Date().getMonth() + 1 }) + 1;
  const origin = toMonthIndex({ year: firstYear });
  const total = (lastYear - firstYear) * 12;
  const years = Array.from({ length: lastYear - firstYear }, (_, index) => firstYear + index);
  const percent = (months: number) => `${(months / total) * 100}%`;

  return (
    <div aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)] gap-x-6 md:grid-cols-[9.5rem_minmax(0,1fr)]">
      {lanes.map((lane) => (
        <div key={lane.label} className="contents">
          <p className="mt-4 text-soft md:mt-0 md:flex md:h-14 md:items-center">{lane.label}</p>
          <div className="relative h-8 border-line md:h-14">
            <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
            {lane.periods.map((period, index) => {
              const start = toMonthIndex(period.start);
              const end = barEnd(period, lane.periods, now);
              const endMonthUnknown = period.end !== "present" && !period.end.month;
              const style = {
                left: percent(start - origin),
                width: percent(end - start),
                "--i": index,
              } as CSSProperties;
              return (
                <span
                  key={index}
                  style={style}
                  className={cn(
                    "animate-bar absolute top-1/2 h-4 -translate-y-1/2 rounded-[3px] border-r-2 border-paper md:h-6",
                    lane.color,
                    endMonthUnknown && "mask-r-from-40% mask-r-to-100%",
                  )}
                />
              );
            })}
          </div>
        </div>
      ))}
      <div className="mt-3 flex border-t border-line pt-2 text-sm tabular-nums text-soft md:col-start-2">
        {years.map((year, index) => (
          <span key={year} className={cn("min-w-0 flex-1", index % 3 !== 0 && "invisible lg:visible")}>
            {year}
          </span>
        ))}
      </div>
    </div>
  );
}

import type { Lang } from "@/i18n/lang";
import type { Period, YearMonth } from "@/types/portfolio";

export const monthNames: Record<Lang, readonly string[]> = {
  lo: [
    "ມັງກອນ", "ກຸມພາ", "ມີນາ", "ເມສາ", "ພຶດສະພາ", "ມິຖຸນາ", "ກໍລະກົດ",
    "ສິງຫາ", "ກັນຍາ", "ຕຸລາ", "ພະຈິກ", "ທັນວາ",
  ],
  en: [
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December",
  ],
};

const words = {
  lo: { to: "ຫາ", present: "ປັດຈຸບັນ" },
  en: { to: "to", present: "Present" },
} as const;

function monthName(month: number, lang: Lang): string {
  const name = monthNames[lang][month - 1];
  if (!name) throw new RangeError(`Month must be 1 to 12, received ${month}`);
  return name;
}

function formatYearMonth({ year, month }: YearMonth, lang: Lang): string {
  return month ? `${monthName(month, lang)} ${year}` : String(year);
}

/** 1 becomes "1st" and 22 becomes "22nd". */
function ordinal(day: number): string {
  const suffix = day >= 11 && day <= 13 ? "th" : (["th", "st", "nd", "rd"][day % 10] ?? "th");
  return `${day}${suffix}`;
}

export function formatPeriod({ start, end, days }: Period, lang: Lang): string {
  const { to, present } = words[lang];
  if (days) {
    const [first, last] = lang === "lo" ? [`ວັນທີ ${days[0]}`, days[1]] : days.map(ordinal);
    return `${first} ${to} ${last} ${formatYearMonth(start, lang)}`;
  }
  if (end === "present") return `${formatYearMonth(start, lang)} ${to} ${present}`;
  if (end.month && end.year === start.year) {
    return `${monthName(start.month, lang)} ${to} ${formatYearMonth(end, lang)}`;
  }
  return `${formatYearMonth(start, lang)} ${to} ${formatYearMonth(end, lang)}`;
}

/** Months since year 0, counting from the first day of the month. */
export function toMonthIndex({ year, month = 1 }: YearMonth): number {
  return year * 12 + (month - 1);
}

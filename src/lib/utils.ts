import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { intlLocale, type Locale } from "@/i18n/locales";

/** Without this, `text-label` and `text-row` (globals.css) pass for colours and a `text-ink-*` after them drops them. */
const twMerge = extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: ["label", "row"] }] } } });

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const dateFormatters = new Map<Locale, Intl.DateTimeFormat>();

/** pt-PT has no short written month in CLDR (`month: "short"` gives 20/11/2026), so it spells the month out. */
const dateOptions: Record<Locale, Intl.DateTimeFormatOptions> = {
  en: { year: "numeric", month: "short", day: "2-digit" },
  pt: { year: "numeric", month: "long", day: "numeric" },
};

/** Formats an ISO date string as "Nov 20, 2026" / "20 de novembro de 2026" (UTC, deterministic). */
export function formatDate(iso: string, locale: Locale) {
  let formatter = dateFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(intlLocale[locale], { ...dateOptions[locale], timeZone: "UTC" });
    dateFormatters.set(locale, formatter);
  }
  return formatter.format(new Date(iso));
}

/**
 * A trip's months under a heading that already says its year: "novembro", "julho – agosto". The
 * full period when it ends in another year, nothing when only that year is known.
 */
export function periodInYear(start: string, end: string | undefined, precision: "month" | "year", locale: Locale): string | undefined {
  if (end && end.slice(0, 4) !== start.slice(0, 4)) return formatPeriod(start, end, precision, locale);
  if (precision === "year") return undefined;
  const formatter = new Intl.DateTimeFormat(intlLocale[locale], { month: "long", timeZone: "UTC" });
  return end ? formatter.formatRange(new Date(start), new Date(end)) : formatter.format(new Date(start));
}

/**
 * A month or a year, or a range of them, from ISO dates: "November 2025", "July – August 2025"
 * / "julho – agosto de 2025", "2016", "2016 – 2017" (UTC).
 */
export function formatPeriod(start: string, end: string | undefined, precision: "month" | "year", locale: Locale) {
  const options: Intl.DateTimeFormatOptions =
    precision === "year" ? { year: "numeric", timeZone: "UTC" } : { year: "numeric", month: "long", timeZone: "UTC" };
  const formatter = new Intl.DateTimeFormat(intlLocale[locale], options);
  return end ? formatter.formatRange(new Date(start), new Date(end)) : formatter.format(new Date(start));
}

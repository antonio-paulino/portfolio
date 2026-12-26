import { intlLocale, type Locale } from "../i18n/locales";

/** Pure helpers for CV periods (client-safe). The Velite schemas live in `period-schema.ts`. */

export type Dated = { start: string; end?: string };

/** `end` is `present`, absent (a single month or year), or not before `start`. */
export const endsAfterStart = ({ start, end }: Dated) => !end || end === "present" || end >= start;

/**
 * A CV span in years: `2022 – 2026`, `2023 – Present`. A single month is written out
 * (`May 2026`, `maio de 2026`). `present` is the dictionary's word for an ongoing end.
 */
export function formatSpan({ start, end }: Dated, present: string, locale: Locale): string {
  if ((!end || end === start) && start.includes("-")) {
    return new Intl.DateTimeFormat(intlLocale[locale], { year: "numeric", month: "long", timeZone: "UTC" }).format(new Date(start));
  }
  const from = start.slice(0, 4);
  const to = end === "present" ? present : (end?.slice(0, 4) ?? from);
  return from === to ? from : `${from} – ${to}`;
}

/** What started last comes first; of two that started together, the one that lasted longer (or still goes on). */
export function byRecency(a: Dated, b: Dated): number {
  const last = ({ start, end }: Dated) => (end === "present" ? "9999" : (end ?? start));
  return b.start.localeCompare(a.start) || last(b).localeCompare(last(a));
}

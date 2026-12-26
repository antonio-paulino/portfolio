import { intlLocale, type Locale } from "@/i18n/locales";

/** "1 trip", "6 places" (or "1 viagem", "6 lugares"), with the locale's plural rules. */
export function countOf(count: number, forms: { one: string; other: string }, locale: Locale): string {
  return `${count} ${new Intl.PluralRules(intlLocale[locale]).select(count) === "one" ? forms.one : forms.other}`;
}

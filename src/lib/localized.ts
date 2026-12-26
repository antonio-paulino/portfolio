import { defaultLocale, type Locale } from "@/i18n/locales";

/**
 * One entry per slug, in `locale` when a translation exists and in the default language
 * otherwise. Posts and projects share this: their files differ only by folder
 * (`blog/<slug>.mdx`, `blog/pt/<slug>.mdx`).
 */
export function inLocale<T extends { slug: string; locale: string }>(list: readonly T[], locale: Locale): T[] {
  const chosen = new Map<string, T>();
  for (const entry of list) {
    const current = chosen.get(entry.slug);
    const better = !current || (entry.locale === locale && current.locale !== locale) || (current.locale !== locale && entry.locale === defaultLocale);
    if (better) chosen.set(entry.slug, entry);
  }
  return [...chosen.values()];
}

/** The language an entry is actually written in, when it differs from the page's (an untranslated fallback). */
export function fallbackLang(entry: { locale: string }, locale: Locale): string | undefined {
  return entry.locale === locale ? undefined : entry.locale;
}

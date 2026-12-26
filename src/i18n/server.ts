import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { languageAlternates } from "@/config/site";
import { getProfile } from "@/lib/profile";
import { format } from "./format";
import { getDictionary } from "./index";
import { isLocale, localizePath, type Locale } from "./locales";

/**
 * The active language in a Server Component, from the `[lang]` root segment. Root
 * params are not available in route handlers: those read `params.lang` instead.
 */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!value || !isLocale(value)) notFound();
  return value;
}

/** Locale, interface strings and resolved profile in one call. */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, dict: getDictionary(locale), profile: getProfile(locale) };
}

/**
 * `alternates` metadata for a page that exists in every language: the canonical URL
 * in `locale`, an `hreflang` entry per language, `x-default` pointing at English, and
 * the RSS feed. Metadata merges `alternates` as a whole, so each page sets all of it.
 */
export function alternates(locale: Locale, path: string) {
  const feedTitle = format(getDictionary(locale).blog.feedTitle, { name: getProfile(locale).name });
  return {
    canonical: localizePath(locale, path),
    languages: languageAlternates(path),
    types: { "application/rss+xml": [{ url: localizePath(locale, "/feed.xml"), title: feedTitle }] },
  };
}

/**
 * Supported languages. Client-safe (no content imports). English is the default and
 * the fallback for any browser language that is not listed here.
 */
export const locales = ["en", "pt"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** BCP 47 tags for `Intl` formatting and `<html lang>`. */
export const intlLocale: Record<Locale, string> = { en: "en-US", pt: "pt-PT" };

/** OpenGraph `og:locale` values. */
export const ogLocale: Record<Locale, string> = { en: "en_US", pt: "pt_PT" };

/** Each language's name, written in that language (for the switcher). */
export const localeNames: Record<Locale, string> = { en: "English", pt: "Português" };

/** Cookie that remembers a language picked with the switcher (read by `src/proxy.ts`). */
export const localeCookie = "lang";

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/**
 * First path segments that change with the language. The key is the route folder under
 * `app/[lang]/` (the name code and content use); the value is what that language shows in
 * the URL. `next.config.ts` rewrites each translated URL to its folder and redirects the
 * folder's own URL to the translated one, so every page has a single address per language.
 */
export const localizedSegments: Record<Locale, Readonly<Record<string, string>>> = {
  en: {},
  pt: { about: "sobre", projects: "projetos", travel: "viagens" },
};

/** Swaps the first segment of `/segment/rest` using `map`; other paths are returned as they are. */
function mapFirstSegment(path: string, map: Readonly<Record<string, string>>): string {
  const [, first = "", ...rest] = path.split("/");
  const mapped = map[first];
  return mapped ? ["", mapped, ...rest].join("/") : path;
}

const reverseSegments = Object.fromEntries(
  locales.map((locale) => [locale, Object.fromEntries(Object.entries(localizedSegments[locale]).map(([k, v]) => [v, k]))]),
) as Record<Locale, Record<string, string>>;

/** `/blog` → `/pt/blog`; `/about/x` → `/pt/sobre/x`; `/` → `/pt`. */
export function localizePath(locale: Locale, path: string): string {
  return `/${locale}${path === "/" ? "" : mapFirstSegment(path, localizedSegments[locale])}`;
}

/** The same page in another language: `/en/blog/x` → `/pt/blog/x`; a bare path just gets the prefix. */
export function swapLocale(pathname: string, locale: Locale): string {
  return localizePath(locale, splitLocale(pathname).path);
}

/**
 * `/pt/sobre/x` → `{ locale: "pt", path: "/about/x" }`: the path comes back with the route
 * folder's name. A path without a locale keeps it `null`.
 */
export function splitLocale(pathname: string): { locale: Locale | null; path: string } {
  const [, first = "", ...rest] = pathname.split("/");
  if (!isLocale(first)) return { locale: null, path: pathname || "/" };
  return { locale: first, path: mapFirstSegment(`/${rest.join("/")}`, reverseSegments[first]) };
}

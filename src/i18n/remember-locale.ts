import { localeCookie, type Locale } from "./locales";

/**
 * Remembers a language picked by hand, for a year, so `src/proxy.ts` sends bare URLs
 * (`/`, a shared `/blog/x` link) to it instead of the browser's language.
 */
export function rememberLocale(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

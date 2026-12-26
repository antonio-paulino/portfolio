import { en, type Dictionary } from "./dictionaries/en";
import { pt } from "./dictionaries/pt";
import type { Locale } from "./locales";

export type { Dictionary } from "./dictionaries/en";
export { format } from "./format";
export {
  defaultLocale,
  intlLocale,
  isLocale,
  localeNames,
  locales,
  localizePath,
  ogLocale,
  type Locale,
} from "./locales";

const dictionaries: Record<Locale, Dictionary> = { en, pt };

/**
 * Interface strings for one locale, for server components. Client components read the
 * same object from `useDictionary()` (`DictionaryProvider`, mounted in the root layout).
 */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

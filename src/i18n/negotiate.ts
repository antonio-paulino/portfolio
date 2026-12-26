import { defaultLocale, isLocale, type Locale } from "./locales";

/**
 * Picks the language for a visitor: a valid `lang` cookie wins, then the first
 * supported language in `Accept-Language` (by q-value), then English. Any regional
 * variant counts (`pt-BR` → `pt`). Pure, so it is unit-tested.
 */
export function pickLocale(cookie: string | undefined, acceptLanguage: string | null): Locale {
  if (cookie && isLocale(cookie)) return cookie;
  if (!acceptLanguage) return defaultLocale;

  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
      const quality = q ? Number.parseFloat(q.slice(2)) : 1;
      return { base: tag.toLowerCase().split("-")[0] ?? "", quality: Number.isNaN(quality) ? 0 : quality, index };
    })
    .filter((entry) => entry.quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  return ranked.map((entry) => entry.base).find(isLocale) ?? defaultLocale;
}

import { format, type Dictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/locales";

type FallbackNoteProps = { lang: string; locale: Locale; t: Dictionary };

/** A line of an article's meta: this post or project has no translation and is shown in `lang`. */
export function FallbackNote({ lang, locale, t }: FallbackNoteProps) {
  const language = isLocale(lang) ? t.language.names[lang] : lang;
  return <p lang={locale}>{format(t.language.untranslated, { language })}</p>;
}

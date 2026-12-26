"use client";

import { usePathname } from "next/navigation";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { intlLocale, localeNames, locales, swapLocale } from "@/i18n/locales";
import { rememberLocale } from "@/i18n/remember-locale";
import { cn } from "@/lib/utils";

/**
 * `EN · PT` in monospace: the current language in primary ink, the other a link to the
 * same page in that language. Each name is announced in its own language. Reads the
 * pathname, which every route resolves while prerendering (all have generateStaticParams),
 * so it needs no Suspense.
 * Plain anchors on purpose: the language is the root layout, so a full page load gives
 * the new document its own head (theme script, `lang`) instead of a client re-render.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  return <LanguageLinks pathname={usePathname() ?? "/"} className={className} />;
}

export function LanguageLinks({ pathname = "/", className }: { pathname?: string; className?: string }) {
  const current = useLocale();
  const { language } = useDictionary();
  return (
    <nav aria-label={language.label} className={cn("font-mono text-xs", className)}>
      <ul className="flex items-center gap-1.5">
        {locales.map((locale, index) => (
          <li key={locale} className="flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true" className="text-ink-secondary/50">·</span>}
            {locale === current ? (
              <span aria-current="true" lang={intlLocale[locale]} title={localeNames[locale]} className="text-ink-primary">
                {locale.toUpperCase()}
              </span>
            ) : (
              <a
                href={swapLocale(pathname, locale)}
                hrefLang={intlLocale[locale]}
                lang={intlLocale[locale]}
                aria-label={localeNames[locale]}
                title={localeNames[locale]}
                onClick={() => rememberLocale(locale)}
                className="rounded-sm text-ink-secondary transition-colors hover:text-accent-interactive"
              >
                {locale.toUpperCase()}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

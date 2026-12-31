"use client";

import { usePathname } from "next/navigation";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { intlLocale, localeNames, locales, swapLocale } from "@/i18n/locales";
import { rememberLocale } from "@/i18n/remember-locale";
import { cn } from "@/lib/utils";

/**
 * EN / PT side by side in one pill: the current language marked, the other a link to the
 * same page in that language. Each name is announced in its own language. Reads the
 * pathname, which every route resolves while prerendering (all have generateStaticParams),
 * so it needs no Suspense. `lg` has bigger touch targets, for the mobile menu.
 * Plain anchors on purpose: the language is the root layout, so a full page load gives
 * the new document its own head (theme script, `lang`) instead of a client re-render.
 */
export function LanguageSwitcher({ size = "sm" }: { size?: "sm" | "lg" }) {
  const pathname = usePathname() ?? "/";
  const current = useLocale();
  const { language } = useDictionary();
  const item = cn("flex items-center rounded-full font-medium", size === "lg" ? "h-9 px-4 text-sm" : "h-6.5 px-1.5 text-[13px]");
  return (
    <nav aria-label={language.label}>
      <ul className="flex items-center gap-0.5 rounded-full bg-ink-secondary/10 p-0.5">
        {locales.map((locale) => (
          <li key={locale}>
            {locale === current ? (
              <span
                aria-current="true"
                lang={intlLocale[locale]}
                title={localeNames[locale]}
                className={cn(item, "bg-ink-secondary/20 text-ink-primary")}
              >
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
                className={cn(item, "press text-ink-secondary hover:text-ink-primary")}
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

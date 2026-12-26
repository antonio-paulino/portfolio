import type { Metadata } from "next";
import { ThemeScript } from "@/components/theme/ThemeScript";
import { LinkArrow } from "@/components/ui/LinkArrow";
import { pillButton, StatusBand, StatusPage } from "@/components/ui/StatusPage";
import { en } from "@/i18n/dictionaries/en";
import { pt } from "@/i18n/dictionaries/pt";
import { intlLocale, localeNames, localizePath } from "@/i18n/locales";
import "./globals.css";

/*
 * 404 for any URL that matches no route (`experimental.globalNotFound`). It renders
 * outside every layout, so there is no language yet: it speaks both, and imports
 * globals.css itself (system fonts; the next/font variables live in the root layout).
 * Plain anchors: there is no router or dictionary provider here.
 */
export const metadata: Metadata = {
  title: `${en.status.notFound.metaTitle} · ${pt.status.notFound.metaTitle}`,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang={intlLocale.en} className="h-full antialiased" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full bg-canvas text-ink-primary">
        <main className="pt-8 md:pt-28">
          <StatusPage
            code="404"
            title={en.status.notFound.title}
            description={en.status.notFound.description}
            actions={
              <a href={localizePath("en", "/")} className={pillButton}>
                <LinkArrow direction="back" />
                {en.status.home}
              </a>
            }
          >
            <StatusBand
              lang={intlLocale.pt}
              code={localeNames.pt}
              description={`${pt.status.notFound.title} ${pt.status.notFound.description}`}
              actions={
                <a href={localizePath("pt", "/")} hrefLang={intlLocale.pt} className={pillButton}>
                  <LinkArrow direction="back" />
                  {pt.status.home}
                </a>
              }
            />
          </StatusPage>
        </main>
      </body>
    </html>
  );
}

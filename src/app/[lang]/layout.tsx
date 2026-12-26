import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { CommandPalette } from "@/components/CommandPalette";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { personJsonLd } from "@/lib/json-ld";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/Navbar";
import { Fireworks } from "@/components/new-year/Fireworks";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Snow } from "@/components/Snow";
import { ThemeScript } from "@/components/theme/ThemeScript";
import { siteConfig } from "@/config/site";
import { intlLocale, locales, ogLocale } from "@/i18n";
import { pickClientDictionary } from "@/i18n/client-dictionary";
import { DictionaryProvider } from "@/i18n/DictionaryProvider";
import { alternates, getI18n } from "@/i18n/server";
import { fontVariables } from "../fonts";
import "../globals.css";

// `viewport-fit=cover` exposes env(safe-area-inset-*) to the mobile nav dock.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // The canvas colour of each theme (`--color-canvas`), for the browser UI.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f13" },
  ],
};

/** Both languages are prerendered. `src/proxy.ts` gives every other path a language prefix first. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { locale, profile } = await getI18n();
  return {
    title: { default: profile.title, template: `%s · ${profile.name}` },
    description: profile.description,
    // Absolute base for the generated opengraph-image URLs.
    metadataBase: new URL(siteConfig.siteUrl),
    openGraph: {
      siteName: profile.name,
      locale: ogLocale[locale],
      alternateLocale: locales.filter((item) => item !== locale).map((item) => ogLocale[item]),
      type: "website",
    },
    // Pages replace this with their own path (`alternates()`); this covers the rest.
    alternates: alternates(locale, "/"),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const { locale, dict, profile } = await getI18n();
  return (
    <html
      lang={intlLocale[locale]}
      data-scroll-behavior="smooth"
      data-grain={siteConfig.experiments.grain ? "" : undefined}
      className={`${fontVariables} h-full antialiased`}
      // ThemeScript sets data-theme and color-scheme before hydration.
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col text-ink-primary">
        {/* Collects MUI (Emotion) styles during SSR so icons hydrate cleanly. */}
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <DictionaryProvider locale={locale} dictionary={pickClientDictionary(dict)}>
            <MotionProvider>
              {/*
               * pb-24 on mobile keeps the bottom nav dock clear of the footer. `.page-glow`
               * draws the subtle radial glow at the top of every page (a ::before, globals.css).
               */}
              <div className="page-glow relative flex flex-1 flex-col pb-24 md:pb-0">
                <Navbar />
                {/*
                 * tabIndex -1: focus target for "back to top" (no ring, see globals.css).
                 * md:pt-28 clears the fixed desktop top bar; mobile has no top bar.
                 */}
                <main id="main" tabIndex={-1} className="flex-1 pt-8 md:pt-28">
                  {children}
                </main>
                <Footer />
              </div>
              <Snow />
              <Fireworks timeZone={profile.timeZone} />
              <ScrollToTop />
              <CommandPalette />
              <JsonLd data={personJsonLd(locale)} />
              {/* Vercel Web Analytics (page views) and Speed Insights (Core Web Vitals): no cookies, same-origin scripts. */}
              <Analytics />
              <SpeedInsights />
            </MotionProvider>
          </DictionaryProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}

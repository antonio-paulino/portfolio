import { defaultLocale, locales, localizePath } from "@/i18n/locales";

/**
 * Technical site settings: the public URL and the navigation. Client-safe (no content
 * imports). Identity, contact and page copy live in `content/profile.yaml`, read with
 * `getProfile()` from `src/lib/profile.ts`; interface strings live in `src/i18n/`.
 */

export const siteConfig = {
  /** Absolute origin, no trailing slash. Set NEXT_PUBLIC_SITE_URL in production (see .env.example). */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  /** Visual experiments, each behind one switch. */
  experiments: {
    /** A faint film grain over the canvas (`html[data-grain]` in globals.css). */
    grain: true,
  },
} as const;

/** Absolute URL for a site path (`/blog` → `https://…/blog`). */
export const absoluteUrl = (path = "/") => `${siteConfig.siteUrl}${path === "/" ? "" : path}`;

/** `hreflang` map for a page in every language, with `x-default` → the default (English) one. */
export function languageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = Object.fromEntries(
    locales.map((locale) => [locale, absoluteUrl(localizePath(locale, path))]),
  );
  languages["x-default"] = absoluteUrl(localizePath(defaultLocale, path));
  return languages;
}

/** Top-level pages shown in the floating nav pill (Home is rendered separately). `key` names the label in the dictionary's `nav`. */
export const navigation = [
  { key: "about", href: "/about" },
  { key: "work", href: "/projects" },
  { key: "blog", href: "/blog" },
] as const;

export type NavHref = "/" | (typeof navigation)[number]["href"];
export type NavKey = "home" | (typeof navigation)[number]["key"];

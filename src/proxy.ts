import { NextResponse, type NextRequest } from "next/server";
import { localeCookie, localizePath, splitLocale } from "@/i18n/locales";
import { pickLocale } from "@/i18n/negotiate";

/**
 * Every page lives under `/en` or `/pt`. A path without a language (`/`, `/blog/x`)
 * is redirected to the visitor's: the `lang` cookie set by the switcher, else the
 * browser's `Accept-Language`, else English.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (splitLocale(pathname).locale) return NextResponse.next();

  const locale = pickLocale(request.cookies.get(localeCookie)?.value, request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = localizePath(locale, pathname);
  url.search = search;

  const response = NextResponse.redirect(url, 307);
  response.headers.set("Vary", "Accept-Language, Cookie");
  return response;
}

export const config = {
  // Skip Next internals and any path with a file extension (icon.svg, sitemap.xml,
  // robots.txt, manifest.webmanifest, feed.xml, screenshots).
  matcher: ["/((?!_next/|api/|.*\\.[^/]+$).*)"],
};

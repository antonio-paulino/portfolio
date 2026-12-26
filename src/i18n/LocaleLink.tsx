"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "./DictionaryProvider";
import { localizePath, splitLocale, type Locale } from "./locales";

/** Prefixes a root-relative path with the locale, unless it already has one. Hashes and queries pass through. */
export function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [path = "/", suffix = ""] = href.split(/(?=[?#])/, 2);
  if (splitLocale(path).locale) return href;
  return localizePath(locale, path) + suffix;
}

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * `next/link` for site paths written without a language (`/blog`, a Velite permalink):
 * it adds the active locale, so content and components never hardcode `/en` or `/pt`.
 */
export function LocaleLink({ href, ...props }: LocaleLinkProps) {
  return <Link href={localizeHref(useLocale(), href)} {...props} />;
}

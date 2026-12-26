import type { Post } from "@content";
import { absoluteUrl } from "@/config/site";
import { intlLocale, locales, localizePath, type Locale } from "@/i18n";
import { getProfile, hasRealEmail, hasRealLinkedIn } from "@/lib/profile";

/**
 * schema.org data for search engines, from `content/profile.yaml`. Only real values:
 * placeholder contact details (example.com email, bare LinkedIn URL) are left out until replaced.
 */
export function personJsonLd(locale: Locale) {
  const profile = getProfile(locale);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": absoluteUrl("/#person"),
    name: profile.name,
    description: profile.role,
    url: absoluteUrl(localizePath(locale, "/")),
    address: { "@type": "PostalAddress", addressCountry: profile.country },
    knowsLanguage: [...locales],
    ...(hasRealEmail(profile) ? { email: profile.mailto } : {}),
    sameAs: [profile.links.github, ...(hasRealLinkedIn(profile) ? [profile.links.linkedin] : [])],
  };
}

export function blogPostingJsonLd(post: Post, locale: Locale) {
  const url = absoluteUrl(localizePath(locale, post.permalink));
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary.text,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    keywords: post.tags.join(", "),
    wordCount: post.metadata.wordCount,
    // The language the post is written in (English when this route shows an untranslated post).
    inLanguage: intlLocale[post.locale],
    author: { "@id": absoluteUrl("/#person"), "@type": "Person", name: getProfile(locale).name, url: absoluteUrl(localizePath(locale, "/about")) },
  };
}

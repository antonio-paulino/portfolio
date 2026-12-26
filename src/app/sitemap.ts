import type { MetadataRoute } from "next";
import { absoluteUrl, languageAlternates, navigation } from "@/config/site";
import { defaultLocale, locales, localizePath } from "@/i18n/locales";
import { getPublishedPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";

type Entry = Omit<MetadataRoute.Sitemap[number], "url" | "alternates">;

/**
 * Every page once per language, each listing its translations (`hreflang`, plus
 * `x-default` → English). Static routes + every Velite post and project, prerendered.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Every slug exists in every language (untranslated ones fall back to English).
  const posts = getPublishedPosts(defaultLocale);
  const latestPost = posts[0]?.date;

  // `/travel` is not in the nav pill but is a page like the others.
  const pages = [{ href: "/" }, ...navigation, { href: "/travel" }].map(({ href }) => ({
    path: href,
    // Only dates we actually know: the blog index changes with its newest post.
    entry: {
      ...(href === "/blog" && latestPost ? { lastModified: latestPost } : {}),
      changeFrequency: "monthly",
      priority: href === "/" ? 1 : 0.8,
    } satisfies Entry,
  }));

  const projectEntries = getProjects(defaultLocale).map((project) => ({
    path: project.permalink,
    entry: { changeFrequency: "yearly", priority: 0.7 } satisfies Entry,
  }));

  const postEntries = posts.map((post) => ({
    path: post.permalink,
    entry: { lastModified: post.updated ?? post.date, changeFrequency: "yearly", priority: 0.7 } satisfies Entry,
  }));

  return [...pages, ...projectEntries, ...postEntries].flatMap(({ path, entry }) => {
    const languages = languageAlternates(path);
    return locales.map((locale) => ({ url: absoluteUrl(localizePath(locale, path)), ...entry, alternates: { languages } }));
  });
}

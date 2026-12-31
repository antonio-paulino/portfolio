import type { Post, Project } from "@content";
import { navigation } from "@/config/site";
import { format, getDictionary, localeNames, locales, type Locale } from "@/i18n";
import type { Command, CommandGroup, SearchSection } from "@/lib/command-filter";
import { getPosts, tocEntries } from "@/lib/posts";
import { getProfile } from "@/lib/profile";
import { getProjects } from "@/lib/projects";
import { aboutSections, articleSections, travelSections } from "@/lib/search-sections";
import { themePreferences } from "@/lib/theme";
import { formatDate } from "@/lib/utils";

/** Both languages; each theme only its own words, so "claro" + Enter picks Light. */
const themeKeywords = { system: "system sistema", light: "light claro", dark: "dark escuro" };

/** The summary, then the body by section. */
function articleText(item: Post | Project): SearchSection[] {
  return [{ text: item.summary.text }, ...articleSections(item.html, tocEntries(item))];
}

/** Serialisable list for the search, built on the server from Velite content. */
export function getCommands(locale: Locale): Command[] {
  const dict = getDictionary(locale);
  const profile = getProfile(locale);
  const group = (key: CommandGroup) => ({ group: key, groupLabel: dict.command.groups[key] });

  // Travel is a page outside the header's navigation, so it is listed here explicitly.
  const pageLinks = [{ key: "home" as const, href: "/" }, ...navigation, { key: "travel" as const, href: "/travel" }];
  const text: Record<string, SearchSection[]> = { about: aboutSections(profile, dict), travel: travelSections(locale, dict) };
  const pages: Command[] = pageLinks.map((item) => ({
    id: `page:${item.href}`,
    ...group("pages"),
    kind: "link",
    label: dict.nav[item.key],
    href: item.href,
    sections: text[item.key],
  }));

  const projects: Command[] = getProjects(locale).map((project) => ({
    id: `project:${project.slug}`,
    ...group("projects"),
    kind: "link",
    label: project.title,
    detail: project.tagline,
    href: project.permalink,
    tags: project.tags,
    sections: articleText(project),
  }));

  const posts: Command[] = getPosts(locale).map((post) => ({
    id: `post:${post.slug}`,
    ...group("blog"),
    kind: "link",
    label: post.title,
    detail: formatDate(post.date, locale),
    href: post.permalink,
    tags: post.tags,
    sections: articleText(post),
  }));

  const contact: Command[] = [
    {
      id: "copy:email",
      ...group("contact"),
      kind: "copy",
      label: dict.command.copyEmail,
      value: profile.email,
      keywords: "mail contact email",
    },
    { id: "link:github", ...group("contact"), kind: "link", label: dict.social.github, href: profile.links.github },
    { id: "link:linkedin", ...group("contact"), kind: "link", label: dict.social.linkedin, href: profile.links.linkedin },
  ];

  // Switch to every other language; matches "language", "idioma" and both names.
  const language: Command[] = locales
    .filter((item) => item !== locale)
    .map((item) => ({
      id: `locale:${item}`,
      ...group("language"),
      kind: "locale",
      label: format(dict.language.switchTo, { language: dict.language.names[item] }),
      locale: item,
      keywords: `${localeNames[item]} language idioma`,
    }));

  // Pick a colour theme directly (the header's button cycles them).
  const theme: Command[] = themePreferences.map((item) => ({
    id: `theme:${item}`,
    ...group("theme"),
    kind: "theme",
    label: format(dict.theme.use, { theme: dict.theme.names[item] }),
    theme: item,
    keywords: `theme tema ${themeKeywords[item]}`,
  }));

  return [...pages, ...projects, ...posts, ...contact, ...language, ...theme];
}

import { navigation } from "@/config/site";
import { format, getDictionary, localeNames, locales, type Locale } from "@/i18n";
import type { Command, CommandGroup } from "@/lib/command-filter";
import { getPosts } from "@/lib/posts";
import { getProfile } from "@/lib/profile";
import { getProjects } from "@/lib/projects";
import { themePreferences } from "@/lib/theme";
import { formatDate } from "@/lib/utils";

/** Serialisable command list for the ⌘K palette, built on the server from Velite content. */
export function getCommands(locale: Locale): Command[] {
  const dict = getDictionary(locale);
  const profile = getProfile(locale);
  const group = (key: CommandGroup) => ({ group: key, groupLabel: dict.command.groups[key] });

  // Travel is a page outside the nav pill, so it is listed here explicitly.
  const pageLinks = [{ key: "home" as const, href: "/" }, ...navigation, { key: "travel" as const, href: "/travel" }];
  const pages: Command[] = pageLinks.map((item) => ({
    id: `page:${item.href}`,
    ...group("pages"),
    kind: "link",
    label: dict.nav[item.key],
    href: item.href,
  }));

  const projects: Command[] = getProjects(locale).map((project) => ({
    id: `project:${project.slug}`,
    ...group("projects"),
    kind: "link",
    label: project.title,
    detail: project.tagline,
    href: project.permalink,
    keywords: project.tags.join(" "),
  }));

  const posts: Command[] = getPosts(locale).map((post) => ({
    id: `post:${post.slug}`,
    ...group("blog"),
    kind: "link",
    label: post.title,
    detail: formatDate(post.date, locale),
    href: post.permalink,
    keywords: post.tags.join(" "),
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

  // Pick a colour theme directly (the top-bar button cycles them).
  const theme: Command[] = themePreferences.map((item) => ({
    id: `theme:${item}`,
    ...group("theme"),
    kind: "theme",
    label: format(dict.theme.use, { theme: dict.theme.names[item] }),
    theme: item,
    keywords: "theme tema dark light escuro claro system sistema",
  }));

  return [...pages, ...projects, ...posts, ...contact, ...language, ...theme];
}

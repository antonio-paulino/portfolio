import { projects, type Project } from "@content";
import type { Locale } from "@/i18n/locales";
import { inLocale } from "./localized";

/** Projects in `locale` (English where there is no translation), in `order`. */
export function getProjects(locale: Locale): Project[] {
  return inLocale(projects, locale).toSorted((a, b) => a.order - b.order);
}

export function getProject(slug: string, locale: Locale): Project | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}

/** Neighbours in `list` (the order of /projects): `previous` is listed before, `next` after. */
export function getAdjacentProjects(slug: string, list: readonly Project[]): { previous?: Project; next?: Project } {
  const index = list.findIndex((project) => project.slug === slug);
  if (index === -1) return {};
  return { previous: list[index - 1], next: list[index + 1] };
}

export type GallerySlide = Project["gallery"][number];

import type { Dictionary, Locale } from "@/i18n";
import { intlLocale } from "@/i18n/locales";
import type { SearchSection } from "./command-filter";
import type { Profile } from "./profile";
import { getPlaces } from "./travel";

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** The text of an HTML fragment, on one line. Code blocks (and Mermaid) are left out: they read as noise in an excerpt. */
export function htmlToText(html: string): string {
  return html
    .replace(/<pre[\s\S]*?<\/pre>/g, " ")
    .replace(/<\/t[dh]>\s*(?=<t[dh])/g, ", ")
    .replace(/<\/tr>/g, ". ")
    .replace(/<\/(?:p|li|h\d|blockquote|figcaption)>|<br\s*\/?>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (entity, name: string) => entities[name] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
}

/** The text of a post or a project, cut at its h2 and h3. `toc` has the same headings in the same order, with their ids. */
export function articleSections(html: string, toc: readonly { id: string; title: string }[]): SearchSection[] {
  const [opening, ...rest] = html.split(/<h[23][^>]*>[\s\S]*?<\/h[23]>/);
  return [{ text: htmlToText(opening) }, ...rest.map((part, index) => ({ ...toc[index], text: htmlToText(part) }))].filter(
    ({ text, ...heading }) => text !== "" || "title" in heading,
  );
}

/** The text of /about, under the ids of its sections. */
export function aboutSections({ about, role }: Profile, dict: Dictionary): SearchSection[] {
  const { sections } = dict.about;
  const entries = (list: readonly { title: string; place?: string; description?: string }[]) =>
    list.map(({ title, place, description }) => [title, place, description].filter(Boolean).join(", ")).join(". ");
  return [
    { id: "introduction", title: sections.introduction, text: htmlToText([role, about.opening, ...about.introduction].join(". ")) },
    {
      id: "focus",
      title: sections.focus,
      text: `${entries(about.focus)}. ${about.technologies.map(({ title, items }) => `${title}: ${items.join(", ")}`).join(". ")}`,
    },
    { id: "studies", title: sections.studies, text: entries(about.studies) },
    { id: "activities", title: sections.activities, text: entries(about.activities) },
    { id: "contact", title: sections.contact, text: about.contact },
  ];
}

/** The places of /travel with their countries. */
export function travelSections(locale: Locale, dict: Dictionary): SearchSection[] {
  const regions = new Intl.DisplayNames([intlLocale[locale]], { type: "region" });
  const text = getPlaces(locale).map(({ name, country }) => `${name} (${regions.of(country) ?? country})`).join(", ");
  return text ? [{ id: "places", title: dict.travel.places.heading, text }] : [];
}

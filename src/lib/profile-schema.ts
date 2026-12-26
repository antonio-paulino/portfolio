import { s } from "velite";
import { locales } from "../i18n/locales";
import { endsAfterStart } from "./period";
import { period, periodEnd } from "./period-schema";

/** Any Zod schema (Velite's `s` is Zod). */
type Schema = Parameters<typeof s.array>[0];

/** A value written once per locale: `{ en: …, pt: … }`. Every locale is required. */
export const l10n = <T extends Schema>(schema: T) =>
  s.object(Object.fromEntries(locales.map((locale) => [locale, schema])) as Record<(typeof locales)[number], T>);

const text = l10n(s.string().min(1));

/**
 * When a CV entry happened: `start` and `end` are a month (`2022-09`) or a year (`2023`);
 * `end: present` while it is ongoing, and no `end` for a single month or year.
 */
const dated = { start: period, end: periodEnd.optional() };
const endCheck = { message: "end is before start", path: ["end"] };

/**
 * `content/profile.yaml`: identity, contact, and the page copy that is not an MDX
 * post or project. Read it only through `getProfile()` (`src/lib/profile.ts`).
 */
export const profileSchema = s.object({
  name: s.string().min(1),
  email: s.string().email(),
  links: s.object({ github: s.string().url(), linkedin: s.string().url() }),
  country: s.string().length(2),
  timeZone: s.string().min(1),
  location: text,
  role: text,
  title: text,
  description: text,
  home: s.object({
    title: text,
    subtitle: text,
    /** The project shown large on the home page: a slug, checked in `prepare`. */
    featured: s.object({ project: s.string().min(1), summary: text }),
    ogDescription: text,
    ogTags: s.array(s.string()).default([]),
  }),
  work: s.object({ description: text, intro: text }),
  blog: s.object({ description: text, intro: text }),
  travel: s.object({ title: text, description: text, intro: text }),
  about: s.object({
    description: text,
    languages: s.array(text),
    /** The opening line of "Who I am", set large. */
    opening: text,
    introduction: l10n(s.array(s.string().min(1)).min(1)),
    focus: s
      .array(
        s.object({
          title: text,
          description: text,
          drawing: s.enum(["compose", "multiplatform", "backend", "distributed"]),
        }),
      )
      .min(1),
    /** Languages and tools, in named groups under the focus cells. */
    technologies: s.array(s.object({ title: text, items: s.array(s.string()).min(1) })).default([]),
    studies: s.array(s.object({ title: text, place: text, description: text.optional(), ...dated }).refine(endsAfterStart, endCheck)),
    /**
     * Activities outside the degree (mentoring, outreach, programmes). `note` is a short extra line, such as a
     * grade; `blogSlug` a post about it, checked in `prepare`.
     */
    activities: s
      .array(s.object({ title: text, place: text.optional(), description: text.optional(), note: text.optional(), blogSlug: s.string().optional(), ...dated }).refine(endsAfterStart, endCheck))
      .default([]),
    contact: text,
  }),
});

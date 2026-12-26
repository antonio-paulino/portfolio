/**
 * Client-safe half of the command palette (no Velite imports, so content never
 * ships in the browser bundle): the command shape and the filter.
 */
import type { Locale } from "@/i18n/locales";
import type { ThemePreference } from "@/lib/theme";

export type CommandGroup = "pages" | "projects" | "blog" | "contact" | "language" | "theme";

export type Command = {
  id: string;
  /** Group key; its heading comes from the dictionary (`command.groups`). */
  group: CommandGroup;
  /** Localized group heading, also matched by the filter. */
  groupLabel: string;
  label: string;
  /** What it is, beside the label: a project's tagline, a post's date. Also matched by the filter. */
  detail?: string;
  /** Extra words matched by the filter (tags). */
  keywords?: string;
} & ({ kind: "link"; href: string } | { kind: "copy"; value: string } | { kind: "locale"; locale: Locale } | { kind: "theme"; theme: ThemePreference });

/** Lower case without accents, so "codigo" finds "código". */
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Match on every word of the query against label + detail + keywords + group, ignoring case and accents. */
export function filterCommands(commands: readonly Command[], query: string): Command[] {
  const words = fold(query).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...commands];
  return commands.filter((command) => {
    const haystack = fold(`${command.label} ${command.detail ?? ""} ${command.keywords ?? ""} ${command.groupLabel}`);
    return words.every((word) => haystack.includes(word));
  });
}

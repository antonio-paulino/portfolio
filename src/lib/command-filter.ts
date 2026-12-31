import type { Locale } from "@/i18n/locales";
import { excerptAround, findWord, fold, hasEvery, queryWords } from "./search-match";
import type { ThemePreference } from "./theme";

/**
 * Client-safe half of the search (no Velite imports, so content never ships in the browser
 * bundle): the command shape, the filter and its ranking.
 */

export type CommandGroup = "pages" | "projects" | "blog" | "contact" | "language" | "theme";

/** A stretch of a page's text, under the heading it can be linked to. No `id`: the text before the first one. */
export type SearchSection = { id?: string; title?: string; text: string };

export type Command = {
  id: string;
  /** Group key; its heading comes from the dictionary (`command.groups`). */
  group: CommandGroup;
  /** Localized group heading, also matched by the filter. */
  groupLabel: string;
  label: string;
  /** What it is, under the label: a project's tagline, a post's date. Also matched by the filter. */
  detail?: string;
  /** Extra words matched by the filter. */
  keywords?: string;
  tags?: readonly string[];
  /** The text of the page, by section. */
  sections?: readonly SearchSection[];
} & ({ kind: "link"; href: string } | { kind: "copy"; value: string } | { kind: "locale"; locale: Locale } | { kind: "theme"; theme: ThemePreference });

/** A command that was found, with where: the section to open and the text around the match. */
export type Hit = Command & { score: number; section?: SearchSection; excerpt?: string };

const sectionText = ({ title = "", text }: SearchSection) => fold(`${title} ${text}`);

/** The best section for the words: one with all of them (its heading first), else the first with any. */
function bestSection(sections: readonly SearchSection[], words: readonly string[]): SearchSection | undefined {
  return (
    sections.find(({ title }) => title && hasEvery(fold(title), words)) ??
    sections.find((section) => hasEvery(sectionText(section), words)) ??
    sections.find((section) => words.some((word) => findWord(sectionText(section), word) !== -1))
  );
}

function rank(command: Command, words: readonly string[]): Hit | undefined {
  const label = fold(command.label);
  const detail = fold(command.detail ?? "");
  const about = `${label} ${detail} ${fold(`${command.keywords ?? ""} ${command.tags?.join(" ") ?? ""} ${command.groupLabel}`)}`;
  const { sections = [] } = command;
  const inAbout = hasEvery(about, words);
  if (!inAbout && !hasEvery(`${about} ${sections.map(sectionText).join(" ")}`, words)) return undefined;
  if (label.startsWith(words.join(" "))) return { ...command, score: 5 };
  if (hasEvery(label, words)) return { ...command, score: 4 };
  if (hasEvery(`${label} ${detail}`, words)) return { ...command, score: 3 };

  // Nothing on the row says why it is here, so it shows the text that does, or the tags.
  const section = bestSection(sections, words);
  if (section) {
    // A project or a post about it comes before a page that only mentions it.
    const inText = command.group === "pages" ? 0.5 : 1;
    const score = inAbout ? 2 : hasEvery(sectionText(section), words) ? inText : 0;
    return { ...command, score, section, excerpt: excerptAround(section.text, words) };
  }
  return { ...command, score: inAbout ? 2 : 0, excerpt: command.tags?.join(" · ") };
}

/**
 * Every command that has all the words of the query, anywhere in it, ignoring case and
 * accents. Best first: the name, then what it is, its tags, and last the text of the page.
 */
export function filterCommands(commands: readonly Command[], query: string): Hit[] {
  const words = queryWords(query);
  if (words.length === 0) return commands.map((command) => ({ ...command, score: 0 }));
  return commands.flatMap((command) => rank(command, words) ?? []).toSorted((a, b) => b.score - a.score);
}

export type CommandGroupItems = { value: CommandGroup; label: string; items: Hit[] };

/** The commands under their groups, both in the order they come in: the group of the best one is first. */
export function groupCommands(commands: readonly Hit[]): CommandGroupItems[] {
  const groups = new Map<CommandGroup, CommandGroupItems>();
  for (const command of commands) {
    const group = groups.get(command.group);
    if (group) group.items.push(command);
    else groups.set(command.group, { value: command.group, label: command.groupLabel, items: [command] });
  }
  return [...groups.values()];
}

/** The most used tags: something to try when a search finds nothing. */
export function popularTags(commands: readonly Command[], limit = 6): string[] {
  const uses = new Map<string, number>();
  for (const tag of commands.flatMap(({ tags = [] }) => tags)) uses.set(tag, (uses.get(tag) ?? 0) + 1);
  return [...uses]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag);
}

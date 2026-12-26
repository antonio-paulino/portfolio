import type { Dictionary } from "./dictionaries/en";

/**
 * The dictionary groups client components read with `useDictionary()`. Only these are
 * serialized into every page's RSC payload (the rest, such as travel, map and diagrams,
 * is read on the server). Add a group here when a client
 * component needs it; `tsc` fails until you do.
 */
export const clientGroups = [
  "status",
  "blog",
  "command",
  "nav",
  "backToTop",
  "gallery",
  "media",
  "code",
  "topBar",
  "language",
  "theme",
] as const satisfies readonly (keyof Dictionary)[];

export type ClientDictionary = Pick<Dictionary, (typeof clientGroups)[number]>;

export function pickClientDictionary(dict: Dictionary): ClientDictionary {
  return Object.fromEntries(clientGroups.map((group) => [group, dict[group]])) as ClientDictionary;
}

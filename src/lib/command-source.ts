import { localizePath, type Locale } from "@/i18n/locales";
import type { Command } from "@/lib/command-filter";

/**
 * Loads the ⌘K commands from `/[lang]/commands.json` once per language and keeps the
 * promise, so opening the palette again (or a preload on hover) never refetches.
 * A failed request is forgotten, so the next open tries again. Client-safe.
 */
const cache = new Map<Locale, Promise<Command[]>>();

export function loadCommands(locale: Locale): Promise<Command[]> {
  let request = cache.get(locale);
  if (!request) {
    request = fetch(localizePath(locale, "/commands.json")).then((response) => {
      if (!response.ok) throw new Error(`commands.json: ${response.status}`);
      return response.json() as Promise<Command[]>;
    });
    request.catch(() => cache.delete(locale));
    cache.set(locale, request);
  }
  return request;
}

/** Starts fetching the list on hover, focus or the first touch of a search button, so it is usually there by the click. */
export const preloadCommands = (locale: Locale) => void loadCommands(locale).catch(() => {});

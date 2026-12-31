import type { Locale } from "@/i18n/locales";
import { loadCommands } from "./command-source";

/** Starts fetching the desktop search and its list, on hover or focus of its button, so both are usually there by the click. */
export function preloadSearch(locale: Locale) {
  void loadCommands(locale).catch(() => {});
  void import("@/components/command/CommandMenu").catch(() => {});
}

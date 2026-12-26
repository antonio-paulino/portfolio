"use client";

import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { openCommandPalette } from "@/lib/command-events";
import { loadCommands } from "@/lib/command-source";

/**
 * Discreet `⌘K` trigger in the top bar; the palette itself is mounted once in the root
 * layout. Hover or focus starts fetching the command list, so it is usually there by the click.
 */
export function CommandButton() {
  const { topBar } = useDictionary();
  const locale = useLocale();
  const preload = () => void loadCommands(locale).catch(() => {});
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      onPointerEnter={preload}
      onFocus={preload}
      aria-label={topBar.commandButton}
      aria-keyshortcuts="Control+K Meta+K"
      title={topBar.commandButtonTitle}
      className="press flex h-7 items-center rounded-md border border-line px-2 font-mono text-label text-ink-secondary transition-colors hover:border-accent-interactive/40 hover:text-ink-primary"
    >
      ⌘K
    </button>
  );
}

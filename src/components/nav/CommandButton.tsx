"use client";

import Search from "@mui/icons-material/Search";
import { useSyncExternalStore } from "react";
import { Kbd } from "@/components/coss/kbd";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { openCommandPalette } from "@/lib/command-events";
import { preloadSearch } from "@/lib/preload-search";

const subscribe = () => () => {};
const onApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/**
 * Opens the ⌘K palette from the top bar: an icon, with its shortcut (⌘K on a Mac, Ctrl K
 * elsewhere) from lg up. The palette itself is mounted once in the root
 * layout. Hover or focus starts fetching the search and its list, so both are usually there by the click.
 */
export function CommandButton() {
  const { topBar } = useDictionary();
  const locale = useLocale();
  const apple = useSyncExternalStore(subscribe, onApple, () => false);
  const preload = () => preloadSearch(locale);
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      onPointerEnter={preload}
      onFocus={preload}
      aria-label={topBar.search}
      aria-keyshortcuts="Control+K Meta+K"
      title={topBar.commandButtonTitle}
      className="press flex h-8 cursor-pointer items-center gap-2 rounded-full px-2 text-ink-secondary hover:bg-ink-secondary/10 hover:text-ink-primary"
    >
      <Search aria-hidden="true" sx={{ fontSize: 17 }} />
      <Kbd aria-hidden="true" className="coss -me-1 whitespace-nowrap max-lg:hidden">{apple ? "⌘K" : "Ctrl K"}</Kbd>
    </button>
  );
}

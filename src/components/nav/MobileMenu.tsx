"use client";

import Search from "@mui/icons-material/Search";
import type { MouseEvent, ReactNode } from "react";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { openCommandPalette } from "@/lib/command-events";
import { preloadCommands } from "@/lib/command-source";
import { mobileMenuId } from "./MobileMenuButton";

/**
 * The phone's menu, opened by the last tab of the dock. A native popover (top layer, closes on
 * a tap outside or Esc, no JS needed to open it), just above the dock. Its content comes from
 * the server; following a link closes it, since the layout (and this panel) survives navigation.
 */
export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  function closeOnLink(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as Element).closest("a")) event.currentTarget.hidePopover();
  }

  return (
    // The click handler only closes the panel once a link inside it is followed.
    <div
      id={mobileMenuId}
      popover="auto"
      aria-label={label}
      role="dialog"
      onClick={closeOnLink}
      className="overlay-rise fixed inset-x-4 top-auto bottom-[calc(5.5rem+env(safe-area-inset-bottom))] mx-auto my-0 h-auto max-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom))] w-auto max-w-sm overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface text-ink-primary md:hidden"
    >
      {children}
    </div>
  );
}

/** The menu's first row, set like a search field: closes the menu and opens the ⌘K palette. */
export function MobileSearchButton() {
  const { topBar, command } = useDictionary();
  const locale = useLocale();
  return (
    <div className="p-3">
      <button
        type="button"
        onPointerDown={() => preloadCommands(locale)}
        onFocus={() => preloadCommands(locale)}
        onClick={(event) => {
          event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
          openCommandPalette();
        }}
        aria-label={topBar.search}
        className="press flex h-12 w-full cursor-pointer items-center gap-3 rounded-full border border-accent-interactive/35 bg-accent-interactive/10 px-4 text-base text-ink-primary active:bg-accent-interactive/18"
      >
        <Search aria-hidden="true" className="text-accent-interactive" sx={{ fontSize: 20 }} />
        {command.placeholder}
      </button>
    </div>
  );
}

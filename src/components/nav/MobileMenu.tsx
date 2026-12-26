"use client";

import Search from "@mui/icons-material/Search";
import type { MouseEvent, ReactNode } from "react";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { openCommandPalette } from "@/lib/command-events";
import { mobileMenuId } from "./MobileMenuButton";

/**
 * The mobile "more" panel, opened by `MobileMenuButton` in the bottom dock. A native
 * popover (top layer, closes on a tap outside or Esc, no JS needed to open it), sitting
 * just above the dock. Its content comes from the server; picking a link (a language,
 * a social link) closes it, since the layout — and this panel — survives navigation.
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
      className="overlay-rise fixed inset-x-4 top-auto bottom-[calc(5rem+env(safe-area-inset-bottom))] mx-auto my-0 h-auto max-h-[calc(100dvh-7rem-env(safe-area-inset-bottom))] w-auto max-w-sm overflow-y-auto overscroll-contain rounded-md border border-line-strong bg-canvas text-ink-primary md:hidden"
    >
      {children}
    </div>
  );
}

/** Closes the panel and opens the ⌘K palette : a full row, set like the palette's own search field. */
export function MobileSearchButton() {
  const { topBar } = useDictionary();
  return (
    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
        openCommandPalette();
      }}
      className="flex h-14 w-full cursor-pointer items-center gap-3 px-4 text-base text-ink-secondary transition-colors hover:text-ink-primary"
    >
      <Search aria-hidden="true" sx={{ fontSize: 18 }} />
      {topBar.search}
    </button>
  );
}

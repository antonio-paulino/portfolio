"use client";

import { CommandDialog, CommandDialogPopup } from "@/components/coss/command-dialog";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { CommandSearch } from "./CommandSearch";

type CommandMenuProps = { open: boolean; onOpenChange: (open: boolean) => void };

/**
 * The ⌘K menu: pages, projects, posts, contact, language and theme, on the coss Command (a
 * dialog with an autocomplete). Loaded on demand by `CommandPalette`. The popup unmounts once
 * closed, so every opening starts with an empty search.
 * It clips its content, so its corners are round with or without the footer (hidden on touch),
 * and on touch it is about half the screen: the keyboard takes the rest.
 */
export default function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const { command: t } = useDictionary();
  return (
    <CommandDialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <CommandDialogPopup portalProps={{ className: "coss" }} className="overflow-clip before:bg-transparent pointer-coarse:sm:max-h-[min(36rem,80vh,max(50dvh,20rem))]" aria-label={t.dialog}>
        <CommandSearch onClose={() => onOpenChange(false)} />
      </CommandDialogPopup>
    </CommandDialog>
  );
}

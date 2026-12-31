"use client";

import { CommandDialog, CommandDialogPopup } from "@/components/coss/command-dialog";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { CommandSearch } from "./CommandSearch";

type CommandMenuProps = { open: boolean; onOpenChange: (open: boolean) => void };

/**
 * The ⌘K menu: pages, projects, posts, contact, language and theme, on the coss Command (a
 * dialog with an autocomplete). Loaded on demand by `CommandPalette`. The popup unmounts once
 * closed, so every opening starts with an empty search.
 */
export default function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const { command: t } = useDictionary();
  return (
    <CommandDialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <CommandDialogPopup portalProps={{ className: "coss" }} className="before:bg-transparent" aria-label={t.dialog}>
        <CommandSearch onClose={() => onOpenChange(false)} />
      </CommandDialogPopup>
    </CommandDialog>
  );
}

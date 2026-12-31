"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { filterCommands, groupCommands, popularTags } from "@/lib/command-filter";
import { OVERLAY_EXIT_MS } from "@/lib/motion";
import { countOf } from "@/lib/plural";
import { queryWords } from "@/lib/search-match";
import { cn } from "@/lib/utils";
import { CommandEmptyState } from "../CommandEmptyState";
import { useCommands } from "../useCommands";
import { CommandField } from "./CommandField";
import { CommandResults, optionId } from "./CommandResults";

type MobileSearchProps = { open: boolean; onClose: () => void };

/** The phone's search window: a native modal <dialog> (focus trap, Esc), a box near the top of the screen with the desktop window's colours and rows. */
export function MobileSearch({ open, onClose }: MobileSearchProps) {
  const { command: t } = useDictionary();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // The content outlives `open` by the exit fade (styles/motion.css, `.overlay`).
  const [rendered, setRendered] = useState(false);
  if (open && !rendered) setRendered(true);

  // Keep the native dialog in sync with `open`.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (open) return;
    const timer = setTimeout(() => setRendered(false), OVERLAY_EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={t.dialog}
      // Closing it from here fires `close` too: only a close of its own (Esc) is news.
      onClose={() => open && onClose()}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="coss overlay mx-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl border bg-popover p-0 text-ink-primary backdrop:bg-black/32 backdrop:backdrop-blur-sm"
    >
      {rendered && <Search onClose={onClose} />}
    </dialog>
  );
}

/** A combobox input drives the listbox through aria-activedescendant. Unmounted on close, so every opening starts empty. */
function Search({ onClose }: { onClose: () => void }) {
  const locale = useLocale();
  const { command: t } = useDictionary();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { commands, failed, status, run } = useCommands(onClose);

  const words = queryWords(query);
  const results = groupCommands(filterCommands(commands ?? [], query)).flatMap(({ items }) => items);
  const active = Math.min(activeIndex, Math.max(results.length - 1, 0));
  const count = words.length > 0 && commands ? countOf(results.length, t.results, locale) : "";

  function search(text: string) {
    setQuery(text);
    setActiveIndex(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((active + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const command = results[active];
      if (command) void run(command);
    }
  }

  return (
    <div>
      <CommandField
        autoFocus
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={results.length > 0 ? optionId(listId, active) : undefined}
        aria-autocomplete="list"
        aria-label={t.dialog}
        placeholder={t.placeholder}
        value={query}
        onChange={(event) => search(event.target.value)}
        onKeyDown={onKeyDown}
        closeLabel={t.close}
        onClose={onClose}
      />

      {/* Its side borders fall outside the window: only the rounded top edge shows. */}
      <div className="-mx-px max-h-[50dvh] overflow-y-auto overscroll-contain rounded-t-xl border border-b-0">
        {results.length > 0 ? (
          <CommandResults id={listId} label={t.listbox} commands={results} words={words} activeIndex={active} onHover={setActiveIndex} onRun={run} />
        ) : commands ? (
          <CommandEmptyState query={query.trim()} topics={popularTags(commands)} onTopic={search} />
        ) : (
          <p className="px-5 py-8 text-center text-sm text-ink-secondary">{failed ? t.loadError : t.loading}</p>
        )}
      </div>

      {/* The key hints mean nothing on touch; the element stays, so the count and a status are announced. */}
      <p
        role="status"
        className={cn("border-t px-5 py-3 text-xs text-ink-secondary", !status && !count && "pointer-coarse:sr-only")}
      >
        {status || count || `↑↓ ${t.keys.move} · ↵ ${t.keys.open}`}
      </p>
    </div>
  );
}

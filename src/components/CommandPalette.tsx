"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { CommandField } from "@/components/command/CommandField";
import { CommandResults, optionId } from "@/components/command/CommandResults";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { localizeHref } from "@/i18n/LocaleLink";
import { swapLocale } from "@/i18n/locales";
import { rememberLocale } from "@/i18n/remember-locale";
import { OPEN_COMMAND_PALETTE } from "@/lib/command-events";
import { OVERLAY_EXIT_MS } from "@/lib/motion";
import { filterCommands, type Command } from "@/lib/command-filter";
import { loadCommands } from "@/lib/command-source";
import { setPreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

/**
 * ⌘K / Ctrl+K menu: pages, projects, posts, contact. Mounted once in the root layout;
 * the top-bar button opens it via a window event. Native modal <dialog> (focus trap,
 * Esc) with a combobox input driving the listbox through aria-activedescendant.
 * The commands are fetched from `/[lang]/commands.json` the first time it opens (or when
 * the top-bar button is hovered), not shipped with every page.
 */
export function CommandPalette() {
  const router = useRouter();
  const { command: t } = useDictionary();
  const locale = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  // The content outlives `open` by the exit fade (styles/motion.css, `.overlay`).
  const [rendered, setRendered] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState("");
  const [commands, setCommands] = useState<readonly Command[] | null>(null);
  const [failed, setFailed] = useState(false);

  const results = commands ? filterCommands(commands, query) : [];
  const active = Math.min(activeIndex, Math.max(results.length - 1, 0));
  const emptyLabel = failed ? t.loadError : commands ? t.noResults : t.loading;

  function show() {
    setQuery("");
    setActiveIndex(0);
    setStatus("");
    setFailed(false);
    setOpen(true);
    setRendered(true);
    loadCommands(locale).then(setCommands, () => setFailed(true));
  }

  // Global shortcut + the top-bar button's event, registered once; `show` is an Effect
  // Event, so it always sees the current locale without re-subscribing.
  const onShow = useEffectEvent(show);
  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) setOpen(false);
        else onShow();
      }
    }
    const onOpen = () => onShow();
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_COMMAND_PALETTE, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_COMMAND_PALETTE, onOpen);
    };
  }, []);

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

  async function run(command: Command) {
    if (command.kind === "copy") {
      try {
        await navigator.clipboard.writeText(command.value);
        setStatus(t.emailCopied);
      } catch {
        setStatus(command.value);
      }
      return;
    }
    setOpen(false);
    if (command.kind === "theme") {
      setPreference(command.theme);
      return;
    }
    if (command.kind === "locale") {
      // An event handler, so the pathname is read from `location` (no Suspense-bound hook).
      rememberLocale(command.locale);
      // A full page load: the language is the root layout (see LanguageLinks).
      window.location.assign(swapLocale(window.location.pathname, command.locale));
      return;
    }
    if (command.href.startsWith("http")) window.open(command.href, "_blank", "noopener,noreferrer");
    else router.push(localizeHref(locale, command.href));
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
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
    <dialog
      ref={dialogRef}
      aria-label={t.dialog}
      onClose={() => setOpen(false)}
      onClick={(event) => event.target === event.currentTarget && setOpen(false)}
      className="overlay mx-auto mt-[12dvh] w-[calc(100%-2rem)] max-w-2xl rounded-md border border-line-strong bg-canvas p-0 text-ink-primary backdrop:bg-canvas/80"
    >
      {rendered && (
        <div>
          <CommandField
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results.length > 0 ? optionId(listId, active) : undefined}
            aria-autocomplete="list"
            placeholder={t.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            closeLabel={t.close}
            onClose={() => setOpen(false)}
          />

          <CommandResults
            id={listId}
            commands={results}
            activeIndex={active}
            onHover={setActiveIndex}
            onRun={run}
            labels={{ noResults: emptyLabel, listbox: t.listbox }}
          />

          {/* The key hints mean nothing on touch; the element stays, so a status is announced. */}
          <p
            role="status"
            className={cn("border-t border-line px-4 py-2.5 font-mono text-label text-ink-secondary md:px-5", !status && "pointer-coarse:sr-only")}
          >
            {status || t.hint}
          </p>
        </div>
      )}
    </dialog>
  );
}

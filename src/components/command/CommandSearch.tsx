"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/coss/button";
import {
  Command,
  CommandCollection,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandList,
  CommandPanel,
} from "@/components/coss/command";
import { Kbd } from "@/components/coss/kbd";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { filterCommands, groupCommands, popularTags, type CommandGroupItems, type Hit } from "@/lib/command-filter";
import { countOf } from "@/lib/plural";
import { queryWords } from "@/lib/search-match";
import { cn } from "@/lib/utils";
import { CommandEmptyState } from "./CommandEmptyState";
import { CommandRow } from "./CommandRow";
import { useCommands } from "./useCommands";

/**
 * The search field, the results by group and the footer. The filter is ours (`filterCommands`:
 * names, tags and the text of the pages, ignoring case and accents, best first), so the
 * autocomplete runs in `mode="none"`.
 */
export function CommandSearch({ onClose }: { onClose: () => void }) {
  const locale = useLocale();
  const { command: t } = useDictionary();
  const [query, setQuery] = useState("");
  const { commands, failed, status, run } = useCommands(onClose);

  const words = useMemo(() => queryWords(query), [query]);
  const hits = useMemo(() => filterCommands(commands ?? [], query), [commands, query]);
  const groups = useMemo(() => groupCommands(hits), [hits]);
  const topics = useMemo(() => popularTags(commands ?? []), [commands]);
  const count = words.length > 0 && commands ? countOf(hits.length, t.results, locale) : "";

  return (
    <Command
      items={groups}
      mode="none"
      value={query}
      // Running a command would write its name in the field.
      onValueChange={(value, { reason }) => reason !== "item-press" && setQuery(value)}
      itemToStringValue={(item) => (item as Hit).label}
    >
      <div className="flex items-center pe-2.5 pt-[env(safe-area-inset-top)]">
        <div className="min-w-0 flex-1">
          <CommandInput placeholder={t.placeholder} aria-label={t.dialog} name="search" enterKeyHint="go" className="text-base sm:text-base" />
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label={t.close} className="px-2 text-accent-interactive">
          {/* There is no Esc key on a touch screen. */}
          <span className="pointer-fine:hidden">{t.close}</span>
          <Kbd aria-hidden="true" className="h-6 px-1.5 pointer-coarse:hidden">
            Esc
          </Kbd>
        </Button>
      </div>
      <CommandPanel className="flex flex-col max-sm:flex-1 max-sm:rounded-none max-sm:border-x-0 max-sm:shadow-none">
        <CommandEmpty>
          {commands ? <CommandEmptyState query={query.trim()} topics={topics} onTopic={setQuery} /> : <p className="py-8">{failed ? t.loadError : t.loading}</p>}
        </CommandEmpty>
        <CommandList aria-label={t.listbox}>
          {(group: CommandGroupItems) => (
            <CommandGroup key={group.value} items={group.items}>
              <CommandGroupLabel className="px-2.5">{group.label}</CommandGroupLabel>
              <CommandCollection>
                {(command: Hit) => <CommandRow key={command.id} command={command} words={words} onRun={() => void run(command)} />}
              </CommandCollection>
            </CommandGroup>
          )}
        </CommandList>
      </CommandPanel>
      <CommandFooter className={cn("max-sm:pb-[calc(0.75rem+env(safe-area-inset-bottom))]", !status && !count && "pointer-coarse:sr-only")}>
        <p role="status">{status || count}</p>
        {/* Key hints mean nothing on touch. */}
        <p aria-hidden="true" className="flex items-center gap-1.5 pointer-coarse:hidden">
          <Kbd>↑↓</Kbd> {t.keys.move} <Kbd className="ms-2">↵</Kbd> {t.keys.open}
        </p>
      </CommandFooter>
    </Command>
  );
}

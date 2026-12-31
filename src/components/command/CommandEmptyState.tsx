"use client";

import { buttonVariants } from "@/components/coss/button-variants";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";

type CommandEmptyStateProps = { query: string; topics: readonly string[]; onTopic: (topic: string) => void };

/** Nothing found: what was searched, and the most used topics to try instead. */
export function CommandEmptyState({ query, topics, onTopic }: CommandEmptyStateProps) {
  const { command: t } = useDictionary();
  return (
    <div className="px-5 py-8 text-center">
      <p className="text-row text-pretty wrap-anywhere text-ink-primary">{format(t.noResults, { query })}</p>
      {topics.length > 0 && (
        <>
          <p className="mt-1 text-sm text-ink-secondary">{t.tryTopic}</p>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {topics.map((topic) => (
              <li key={topic}>
                <button type="button" onClick={() => onTopic(topic)} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  {topic}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

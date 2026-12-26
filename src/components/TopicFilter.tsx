"use client";

import { useId, useState } from "react";
import { frameGridWide, frameInset } from "@/components/ui/frame-styles";
import { TextToggle } from "@/components/ui/TextToggle";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { cn } from "@/lib/utils";

/** How many topics show before "More topics": about three lines on a phone, two on a wide screen. */
const shown = { mobile: 5, desktop: 10 };

type TopicFilterProps = {
  /** Most used first, so the ones left out are the rarest. */
  topics: readonly string[];
  active: string | null;
  onChange: (topic: string | null) => void;
};

/**
 * The filter band of /blog: topics as plain text on wrapped lines. However many there are,
 * the band stays short: the rest open with "More topics". The active one is never hidden.
 */
export function TopicFilter({ topics, active, onChange }: TopicFilterProps) {
  const [expanded, setExpanded] = useState(false);
  const { blog } = useDictionary();
  const labelId = useId();
  const listId = useId();

  function visibility(topic: string, index: number) {
    if (expanded || topic === active) return undefined;
    if (index >= shown.desktop) return "hidden";
    return index >= shown.mobile ? "max-md:hidden" : undefined;
  }

  return (
    <div className={cn(frameGridWide, frameInset, "items-baseline gap-y-2 py-5")}>
      <p id={labelId} className="font-mono text-xs text-ink-secondary">
        {blog.filterLabel}
      </p>
      <div id={listId} role="group" aria-labelledby={labelId} className="-mb-1.5 flex flex-wrap gap-x-5 lg:-mt-1.5">
        <TextToggle label={blog.allTags} selected={active === null} onClick={() => onChange(null)} />
        {topics.map((topic, index) => (
          <TextToggle
            key={topic}
            label={topic}
            selected={active === topic}
            onClick={() => onChange(active === topic ? null : topic)}
            className={visibility(topic, index)}
          />
        ))}
        {topics.length > shown.mobile && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => setExpanded(!expanded)}
            className={cn(
              "cursor-pointer py-1.5 font-mono text-xs text-accent-interactive transition-colors hover:text-ink-primary",
              topics.length <= shown.desktop && "md:hidden",
            )}
          >
            {expanded ? blog.fewerTopics : blog.moreTopics}
          </button>
        )}
      </div>
    </div>
  );
}

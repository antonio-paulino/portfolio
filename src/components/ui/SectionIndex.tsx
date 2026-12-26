"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useIndexIndicator } from "./useIndexIndicator";

export type IndexEntry = { id: string; title: string; depth?: 1 | 2 };

/** Reading line: an entry becomes active once its element's top passes 30% of the viewport. */
const READING_LINE = 0.3;

/**
 * Vertical index of a post or project (h2 / h3 headings), with a short blue dash at the
 * frame's edge beside the active entry.
 *
 * The active entry is the last one whose element is above the reading line. It is
 * derived from positions on scroll (rAF-throttled) rather than from
 * IntersectionObserver crossings alone, which miss headings that jump past a band
 * during a fast scroll.
 */
export function SectionIndex({ entries, label = "On this page" }: { entries: readonly IndexEntry[]; label?: string }) {
  const [active, setActive] = useState<string>(entries[0]?.id ?? "");

  useEffect(() => {
    const elements = entries.map(({ id }) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    let frame = 0;

    function update() {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      let current = elements[0]?.id ?? "";
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= line) current = element.id;
        else break;
      }
      // At the very bottom, the last entry wins even if it can't reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = elements.at(-1)?.id ?? current;
      }
      setActive(current);
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [entries]);

  const { listRef, dashRef, registerLink } = useIndexIndicator(active);

  return (
    <nav aria-label={label}>
      <div ref={listRef} className="group/index relative">
      <span
        ref={dashRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 -left-12 h-px w-8 bg-accent-interactive opacity-0 group-data-measured/index:opacity-100"
      />
      <ul className="space-y-2.5">
        {entries.map(({ id, title, depth = 1 }) => {
          const current = id === active;
          return (
            <li key={id} className={cn(depth === 2 && "pl-4")}>
              <a
                ref={registerLink(id)}
                href={`#${id}`}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "relative block text-row leading-snug text-pretty transition-colors",
                  depth === 2 && "text-sm",
                  current ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary",
                )}
              >
                {current && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 -left-12 h-px w-8 bg-accent-interactive group-data-measured/index:hidden"
                  />
                )}
                {title}
              </a>
            </li>
          );
        })}
      </ul>
      </div>
    </nav>
  );
}

import { useEffect } from "react";
import type { Hit } from "@/lib/command-filter";
import { cn } from "@/lib/utils";
import { RowContent, rowStyles } from "../RowContent";

type CommandResultsProps = {
  id: string;
  label: string;
  commands: readonly Hit[];
  /** The query's words, marked in the rows. */
  words: readonly string[];
  activeIndex: number;
  onHover: (index: number) => void;
  onRun: (command: Hit) => void;
};

export const optionId = (listId: string, index: number) => `${listId}-option-${index}`;

/** The phone window's grouped listbox (`aria-activedescendant` pattern: focus stays in the input). */
export function CommandResults({ id, label, commands, words, activeIndex, onHover, onRun }: CommandResultsProps) {
  // Keep the active option visible while the arrow keys move it. The whole <li> is
  // scrolled, so the first option of a group brings its group label along.
  useEffect(() => {
    document.getElementById(optionId(id, activeIndex))?.closest("li")?.scrollIntoView({ block: "nearest" });
  }, [id, activeIndex]);

  return (
    <ul id={id} role="listbox" aria-label={label} className="p-2">
      {commands.map((command, index) => {
        const showGroup = index === 0 || commands[index - 1]?.group !== command.group;
        const active = index === activeIndex;
        return (
          <li key={command.id} role="presentation" className={cn("scroll-my-2", showGroup && index > 0 && "mt-1.5")}>
            {showGroup && (
              <p role="presentation" className="px-2.5 py-1.5 text-xs font-medium text-ink-secondary">
                {command.groupLabel}
              </p>
            )}
            <div
              id={optionId(id, index)}
              role="option"
              aria-selected={active}
              data-highlighted={active || undefined}
              onMouseMove={() => onHover(index)}
              onClick={() => onRun(command)}
              className={cn("flex items-center", rowStyles)}
            >
              <RowContent command={command} words={words} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

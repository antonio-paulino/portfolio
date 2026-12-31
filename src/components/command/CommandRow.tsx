import { CommandItem } from "@/components/coss/command";
import type { Hit } from "@/lib/command-filter";
import { RowContent, rowStyles } from "./RowContent";

type CommandRowProps = {
  command: Hit;
  /** The query's words, marked in the row. */
  words: readonly string[];
  onRun: () => void;
};

/** One result of the desktop window. */
export function CommandRow({ command, words, onRun }: CommandRowProps) {
  return (
    <CommandItem value={command} onClick={onRun} className={rowStyles}>
      <RowContent command={command} words={words} />
    </CommandItem>
  );
}

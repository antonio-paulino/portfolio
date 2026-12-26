import ArticleOutlined from "@mui/icons-material/ArticleOutlined";
import ContentCopy from "@mui/icons-material/ContentCopy";
import GridViewOutlined from "@mui/icons-material/GridViewOutlined";
import NorthEast from "@mui/icons-material/NorthEast";
import SubdirectoryArrowRight from "@mui/icons-material/SubdirectoryArrowRight";
import TranslateOutlined from "@mui/icons-material/TranslateOutlined";
import ContrastOutlined from "@mui/icons-material/ContrastOutlined";
import type { SvgIconComponent } from "@mui/icons-material";
import { useEffect } from "react";
import type { Command, CommandGroup } from "@/lib/command-filter";
import { cn } from "@/lib/utils";
import { monoLabel } from "@/components/ui/label";

const icons: Record<CommandGroup, SvgIconComponent> = {
  pages: SubdirectoryArrowRight,
  projects: GridViewOutlined,
  blog: ArticleOutlined,
  contact: NorthEast,
  language: TranslateOutlined,
  theme: ContrastOutlined,
};

type CommandResultsProps = {
  id: string;
  commands: readonly Command[];
  activeIndex: number;
  onHover: (index: number) => void;
  onRun: (command: Command) => void;
  labels: { noResults: string; listbox: string };
};

export const optionId = (listId: string, index: number) => `${listId}-option-${index}`;

/** Grouped listbox for the palette (`aria-activedescendant` pattern: focus stays in the input). */
export function CommandResults({ id, commands, activeIndex, onHover, onRun, labels }: CommandResultsProps) {
  // Keep the active option visible while the arrow keys move it. The whole <li> is
  // scrolled, so the first option of a group brings its group label along.
  useEffect(() => {
    document.getElementById(optionId(id, activeIndex))?.closest("li")?.scrollIntoView({ block: "nearest" });
  }, [id, activeIndex]);

  if (commands.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-ink-secondary">{labels.noResults}</p>;
  }

  return (
    <ul id={id} role="listbox" aria-label={labels.listbox} className="max-h-[50dvh] overflow-y-auto overscroll-contain pb-2">
      {commands.map((command, index) => {
        const Icon = command.kind === "copy" ? ContentCopy : icons[command.group];
        const showGroup = index === 0 || commands[index - 1]?.group !== command.group;
        const active = index === activeIndex;
        return (
          <li key={command.id} role="presentation" className={cn(showGroup && index > 0 && "mt-2 border-t border-line")}>
            {showGroup && (
              <p role="presentation" className={cn("px-4 pt-4 pb-2 md:px-5", monoLabel)}>
                {command.groupLabel}
              </p>
            )}
            <div
              id={optionId(id, index)}
              role="option"
              aria-selected={active}
              onMouseMove={() => onHover(index)}
              onClick={() => onRun(command)}
              className={cn(
                "flex cursor-pointer items-center gap-3 border-l-2 px-4 py-2.5 text-sm md:px-5",
                active ? "border-accent-interactive bg-surface text-ink-primary" : "border-transparent text-ink-secondary",
              )}
            >
              <Icon aria-hidden="true" sx={{ fontSize: 16 }} />
              <span className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                <span>{command.label}</span>
                {command.detail && <span className="text-xs text-ink-secondary sm:max-w-3/5 sm:shrink-0 sm:text-right">{command.detail}</span>}
              </span>
              <span aria-hidden="true" className={cn("font-mono text-label text-ink-secondary pointer-coarse:hidden", !active && "invisible")}>
                ↵
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

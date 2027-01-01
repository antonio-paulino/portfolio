import ArticleOutlined from "@mui/icons-material/ArticleOutlined";
import AutoStoriesOutlined from "@mui/icons-material/AutoStoriesOutlined";
import ContentCopy from "@mui/icons-material/ContentCopy";
import ContrastOutlined from "@mui/icons-material/ContrastOutlined";
import GridViewOutlined from "@mui/icons-material/GridViewOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import KeyboardReturn from "@mui/icons-material/KeyboardReturn";
import type { SvgIconComponent } from "@mui/icons-material";
import NorthEast from "@mui/icons-material/NorthEast";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import SubdirectoryArrowRight from "@mui/icons-material/SubdirectoryArrowRight";
import TranslateOutlined from "@mui/icons-material/TranslateOutlined";
import type { CommandGroup, Hit } from "@/lib/command-filter";
import { markMatches } from "@/lib/search-match";

const icons: Record<CommandGroup, SvgIconComponent> = {
  pages: SubdirectoryArrowRight,
  projects: GridViewOutlined,
  blog: ArticleOutlined,
  contact: NorthEast,
  language: TranslateOutlined,
  theme: ContrastOutlined,
};

/** The pages have the icons of the navigation pill. */
const pageIcons: Record<string, SvgIconComponent> = {
  "page:/": HomeOutlined,
  "page:/about": PersonOutlined,
  "page:/projects": GridViewOutlined,
  "page:/blog": AutoStoriesOutlined,
  "page:/travel": PlaceOutlined,
};

/**
 * The row both windows share. The highlighted one (`data-highlighted`) is set like the pill's
 * active link; `RowContent` follows it through the `group/row`.
 */
export const rowStyles =
  "group/row cursor-pointer gap-3 rounded-lg px-2.5 py-2 data-highlighted:bg-accent-primary/30 data-highlighted:inset-ring data-highlighted:inset-ring-accent-interactive/40";

type RowContentProps = {
  command: Hit;
  /** The query's words, marked in the row. */
  words: readonly string[];
};

/**
 * One result: its icon, its name, and under it what it is (a tagline, a date) or, when the
 * match is in the page's text, the section and the words around it.
 */
export function RowContent({ command, words }: RowContentProps) {
  const Icon = command.kind === "copy" ? ContentCopy : (pageIcons[command.id] ?? icons[command.group]);
  const { excerpt, section } = command;
  return (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted text-ink-secondary group-data-highlighted/row:border-accent-interactive/40 group-data-highlighted/row:text-accent-interactive">
        <Icon aria-hidden="true" sx={{ fontSize: 17 }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-row leading-snug font-medium text-pretty text-ink-primary">
          <Marked text={command.label} words={words} />
        </span>
        {(excerpt ?? command.detail) && (
          <span className="mt-0.5 line-clamp-2 text-sm max-md:line-clamp-3 leading-snug font-normal text-ink-secondary group-data-highlighted/row:text-ink-primary/80">
            {section?.title && (
              <span className="text-ink-primary">
                <Marked text={section.title} words={words} />
                {": "}
              </span>
            )}
            <Marked text={excerpt ?? command.detail ?? ""} words={words} />
          </span>
        )}
      </span>
      <KeyboardReturn
        aria-hidden="true"
        className="shrink-0 text-ink-secondary opacity-0 group-data-highlighted/row:opacity-100 pointer-coarse:hidden!"
        sx={{ fontSize: 16 }}
      />
    </>
  );
}

function Marked({ text, words }: { text: string; words: readonly string[] }) {
  return markMatches(text, words).map((part, index) =>
    part.match ? (
      <mark key={index} className="rounded-[2px] bg-accent-interactive/22 text-ink-primary">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

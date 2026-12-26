import { DraftBadge } from "@/components/ui/DraftBadge";
import { frameGridWide, frameInset, frameRowHeading, frameRowHover } from "@/components/ui/frame-styles";
import { InlineMarkdown } from "@/components/ui/InlineMarkdown";
import { rowMeta, rowTitle } from "@/components/ui/row";
import { TagList } from "@/components/ui/TagList";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { format } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import type { InlineToken } from "@/lib/inline-markdown";
import { cn, formatDate } from "@/lib/utils";

export type PostListItem = {
  href: string;
  title: string;
  /** Inline-markdown tokens parsed by Velite (`code`, **strong**, *em*). */
  summary: readonly InlineToken[];
  /** ISO date string. */
  date: string;
  /** Minutes. */
  readingTime: number;
  tags: readonly string[];
  /** Only ever true in `npm run dev` (see `getPosts`). */
  draft?: boolean;
  /** Set when the post is not translated into the page's language: the language it is in. */
  lang?: string;
};

/** Full-width rows of the frame, each one link: date and reading time on the left, title, summary and tags on the right. */
export function PostList({ items, locale, t }: { items: readonly PostListItem[]; locale: Locale; t: Dictionary["blog"] }) {
  return (
    <ol className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className={cn(
              "group items-baseline gap-3 py-8 focus-visible:-outline-offset-2 md:py-10 lg:gap-8",
              frameGridWide,
              frameInset,
              frameRowHover,
            )}
          >
            <div className={cn("flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-ink-secondary lg:flex-col", rowMeta)}>
              <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
              <span>{format(t.readingTime, { minutes: item.readingTime })}</span>
            </div>
            <div lang={item.lang}>
              <h2 className={cn("max-w-160", frameRowHeading, rowTitle)}>
                {item.title}
                {item.draft && <DraftBadge label={t.draft} className="ml-3 align-middle" />}
              </h2>
              <p className="mt-3 max-w-168 text-pretty text-ink-secondary">
                <InlineMarkdown tokens={item.summary} />
              </p>
              <TagList tags={item.tags} className="mt-4" />
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}

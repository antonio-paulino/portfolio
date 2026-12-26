import type { Post } from "@content";
import { frameBleedEnd, frameGridWide, frameInset, frameRowHeading, frameRowHover } from "@/components/ui/frame-styles";
import { rowMeta, rowTitle } from "@/components/ui/row";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { getI18n } from "@/i18n/server";
import { cn, formatDate } from "@/lib/utils";

/** "Related": plain text rows (no cards) of posts sharing tags, above the pager. */
export async function RelatedPosts({ posts }: { posts: readonly Post[] }) {
  if (posts.length === 0) return null;
  const { locale, dict } = await getI18n();
  return (
    <aside aria-labelledby="related-heading" className={cn("max-lg:pt-10", frameGridWide, frameInset)}>
      <h2 id="related-heading" className={cn("lg:py-8", frameRowHeading)}>
        {dict.blog.related}
      </h2>
      <ul className={cn("divide-y divide-line max-lg:border-t max-lg:border-line", frameBleedEnd)}>
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={post.permalink}
              className={cn(
                "group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-6 py-5 focus-visible:-outline-offset-2 md:flex-nowrap md:px-12 lg:-ml-8 lg:pl-8",
                frameRowHover,
              )}
            >
              <span className={cn("leading-snug font-medium text-ink-primary", rowTitle)}>{post.title}</span>
              <time dateTime={post.date} className={cn("shrink-0 font-mono text-xs text-ink-secondary", rowMeta)}>
                {formatDate(post.date, locale)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

import type { Post } from "@content";
import { frameBleed, frameGrid, frameHeading, frameInset, frameTitleRow } from "@/components/ui/frame-styles";
import { DraftBadge } from "@/components/ui/DraftBadge";
import { InlineMarkdown } from "@/components/ui/InlineMarkdown";
import { rowMeta, rowTitle } from "@/components/ui/row";
import { TextLink } from "@/components/ui/TextLink";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { getI18n } from "@/i18n/server";
import { cn, formatDate } from "@/lib/utils";

/** The newest posts as full-width rows of the frame: the date on the left, title and summary on the right. */
export async function HomePosts({ posts }: { posts: readonly Post[] }) {
  const { locale, dict } = await getI18n();
  return (
    <section aria-labelledby="posts-title" className={cn("pt-12 md:pt-18", frameInset)}>
      <div className={frameTitleRow}>
        <h2 id="posts-title" className={frameHeading}>
          {dict.home.latestPosts}
        </h2>
        <TextLink href="/blog" className="self-start text-base md:self-auto">
          {dict.home.allPosts}
        </TextLink>
      </div>
      <ul className={cn("mt-9", frameBleed)}>
        {posts.map((post) => (
          <li key={post.slug} className="border-t border-line">
            <Link
              href={post.permalink}
              className={cn(
                "group items-baseline gap-y-1.5 py-7 transition-colors hover:bg-surface/55 focus-visible:-outline-offset-2",
                frameGrid,
                frameInset,
              )}
            >
              <time dateTime={post.date} className={cn("font-mono text-xs text-ink-secondary", rowMeta)}>
                {formatDate(post.date, locale)}
              </time>
              <div>
                <h3 className={cn("max-w-136 text-[1.375rem] leading-snug font-semibold tracking-tight text-balance text-ink-primary", rowTitle)}>
                  {post.title}
                  {post.draft && <DraftBadge label={dict.blog.draft} className="ml-2 align-middle" />}
                </h3>
                <p className="mt-2 max-w-160 text-row text-pretty text-ink-secondary">
                  <InlineMarkdown tokens={post.summary.tokens} />
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

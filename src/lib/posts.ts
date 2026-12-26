import { posts, type Post } from "@content";
import type { PostListItem } from "@/components/PostList";
import type { Locale } from "@/i18n/locales";
import { fallbackLang, inLocale } from "./localized";

/** `npm run dev` shows drafts (labelled) so they can be reviewed; builds never do. */
const showDrafts = process.env.NODE_ENV === "development";

const newestFirst = (a: Post, b: Post) => b.date.localeCompare(a.date);

/**
 * Posts for pages and navigation in `locale`, newest first: each post in that language,
 * or in English when it has no translation (`post.locale` says which). Drafts only in dev.
 */
export function getPosts(locale: Locale): Post[] {
  return inLocale(posts.filter((post) => showDrafts || !post.draft), locale).toSorted(newestFirst);
}

/** Published posts only, in every environment — for the feed, sitemap and anything syndicated. */
export function getPublishedPosts(locale: Locale): Post[] {
  return inLocale(posts.filter((post) => !post.draft), locale).toSorted(newestFirst);
}

export function getPost(slug: string, locale: Locale): Post | undefined {
  return getPosts(locale).find((post) => post.slug === slug);
}

/** Chronological neighbours in `list`: `previous` is the older post, `next` the newer one. */
export function getAdjacentPosts(slug: string, list: readonly Post[]): { previous?: Post; next?: Post } {
  const index = list.findIndex((post) => post.slug === slug);
  if (index === -1) return {};
  return { previous: list[index + 1], next: list[index - 1] };
}

/**
 * Other posts sharing at least one tag, most shared tags first, then newest.
 * Adjacent posts are excluded: the pager already links them.
 */
export function getRelatedPosts(post: Post, list: readonly Post[], limit = 3): Post[] {
  const { previous, next } = getAdjacentPosts(post.slug, list);
  const skip = new Set([post.slug, previous?.slug, next?.slug]);
  const tags = new Set(post.tags);
  return list
    .filter((other) => !skip.has(other.slug))
    .map((other) => ({ other, shared: other.tags.filter((tag) => tags.has(tag)).length }))
    .filter(({ shared }) => shared > 0)
    .toSorted((a, b) => b.shared - a.shared || newestFirst(a.other, b.other))
    .slice(0, limit)
    .map(({ other }) => other);
}

/** Flattens Velite's heading tree (h2 → h3) of a post or project into index entries. */
export function tocEntries(post: Pick<Post, "toc">): { id: string; title: string; depth: 1 | 2 }[] {
  return post.toc.flatMap((h2) => [
    { id: h2.url.slice(1), title: h2.title, depth: 1 as const },
    ...h2.items.map((h3) => ({ id: h3.url.slice(1), title: h3.title, depth: 2 as const })),
  ]);
}

/** Shape used by `PostList` (serialisable, so it can cross into the client tag filter). */
export function toListItem(post: Post, locale: Locale): PostListItem {
  return {
    lang: fallbackLang(post, locale),
    href: post.permalink,
    title: post.title,
    summary: post.summary.tokens,
    date: post.date,
    readingTime: post.readingTime,
    tags: post.tags,
    draft: post.draft,
  };
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article/ArticleBody";
import { PdfDownload } from "@/components/article/PdfDownload";
import { ArticleFallback, ArticleHeader } from "@/components/article/ArticleHeader";
import { Pager } from "@/components/article/Pager";
import { ReadingProgress } from "@/components/article/ReadingProgress";
import { RelatedPosts } from "@/components/article/RelatedPosts";
import { JsonLd } from "@/components/JsonLd";
import { ProjectGallery } from "@/components/ProjectGallery";
import { DraftBadge } from "@/components/ui/DraftBadge";
import { FallbackNote } from "@/components/article/FallbackNote";
import { Frame } from "@/components/ui/Frame";
import { format } from "@/i18n";
import { defaultLocale } from "@/i18n/locales";
import { alternates, getI18n } from "@/i18n/server";
import { blogPostingJsonLd } from "@/lib/json-ld";
import { fallbackLang } from "@/lib/localized";
import { getAdjacentPosts, getPost, getPosts, getRelatedPosts, tocEntries } from "@/lib/posts";
import { formatDate } from "@/lib/utils";

// Cache Components: every known slug is prerendered at build time. Unknown slugs
// render on request and resolve to a 404 via `notFound()` (`dynamicParams` is not
// available with `cacheComponents`).
export function generateStaticParams() {
  // Every language lists every slug (untranslated posts fall back to English).
  return getPosts(defaultLocale).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getI18n();
  const post = getPost(slug, locale);
  if (!post) return {};
  return {
    title: post.title,
    alternates: alternates(locale, post.permalink),
    description: post.summary.text,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary.text,
      publishedTime: post.date,
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      tags: post.tags,
    },
    ...(post.draft ? { robots: { index: false } } : {}),
  };
}

export default function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  return (
    <Frame>
      {/* Params are awaited inside Suspense so unlisted slugs still get a static shell. */}
      <Suspense fallback={<ArticleFallback />}>
        <Article params={params} />
      </Suspense>
    </Frame>
  );
}

async function Article({ params }: { params: PageProps<"/[lang]/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const { locale, dict } = await getI18n();
  const post = getPost(slug, locale);
  if (!post) notFound();
  const list = getPosts(locale);
  const { blog } = dict;
  const lang = fallbackLang(post, locale);

  return (
    <>
      <ReadingProgress />
      <article lang={lang} className="divide-y divide-line">
        <ArticleHeader
          back={{ href: "/blog", label: blog.back }}
          title={post.title}
          summary={post.summary.tokens}
          tags={post.tags}
          actions={post.pdf && <PdfDownload pdf={post.pdf} locale={locale} t={blog.pdf} />}
          meta={
            <>
              <p>
                <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                {post.draft && <DraftBadge label={blog.draft} className="ml-3 align-middle" />}
              </p>
              {post.updated && (
                <p>
                  {blog.updated} <time dateTime={post.updated}>{formatDate(post.updated, locale)}</time>
                </p>
              )}
              <p>{format(blog.readingTime, { minutes: post.readingTime })}</p>
              {lang && <FallbackNote lang={lang} locale={locale} t={dict} />}
            </>
          }
        />
        {post.gallery.length > 0 && <ProjectGallery title={post.title} slides={post.gallery} priority />}
        <ArticleBody code={post.body} toc={tocEntries(post)} tocLabel={blog.onThisPage} />
        <RelatedPosts posts={getRelatedPosts(post, list)} />
        <Pager
          label={blog.morePosts}
          {...getAdjacentPosts(post.slug, list)}
          previousLabel={blog.previousPost}
          nextLabel={blog.nextPost}
        />
      </article>
      <JsonLd data={blogPostingJsonLd(post, locale)} />
    </>
  );
}

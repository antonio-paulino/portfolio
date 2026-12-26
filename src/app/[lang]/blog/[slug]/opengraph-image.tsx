import { notFound } from "next/navigation";
import { defaultLocale, format, getDictionary, isLocale } from "@/i18n";
import { clip, ogContentType, ogImage, ogSize } from "@/lib/og";
import { getPost, getPosts } from "@/lib/posts";
import { getProfile } from "@/lib/profile";
import { formatDate } from "@/lib/utils";

// `alt` is a static export, so it cannot follow the route's language: it uses the default one.
export const alt = format(getDictionary(defaultLocale).og.postAlt, { name: getProfile(defaultLocale).name });
export const size = ogSize;
export const contentType = ogContentType;

// One prerendered card per post (Cache Components: no `dynamicParams`).
export function generateStaticParams() {
  return getPosts(defaultLocale).map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = getPost(slug, locale);
  if (!post) notFound();
  const dict = getDictionary(locale);

  return ogImage({
    locale,
    eyebrow: [dict.og.blog, formatDate(post.date, locale), format(dict.blog.readingTime, { minutes: post.readingTime })].join(" · "),
    title: post.title,
    description: clip(post.summary.text),
    tags: post.tags,
  });
}

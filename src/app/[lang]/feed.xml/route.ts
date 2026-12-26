import { absoluteUrl } from "@/config/site";
import { format, getDictionary, intlLocale, isLocale, locales, localizePath } from "@/i18n";
import { absolutize, cdata, escapeXml } from "@/lib/feed";
import { getPublishedPosts } from "@/lib/posts";
import { getProfile } from "@/lib/profile";

/**
 * RSS 2.0 feed of published posts, with the full article in `content:encoded`.
 * It touches no request data, so with Cache Components it is prerendered at build
 * time like any static route, once per language. Route handlers get no root params,
 * so the language comes from `params`.
 */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/feed.xml">) {
  const { lang: locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const posts = getPublishedPosts(locale);
  const profile = getProfile(locale);
  const feedUrl = absoluteUrl(localizePath(locale, "/feed.xml"));
  // Deterministic build date: the newest post, not "now".
  const lastBuild = posts[0] ? new Date(posts[0].date).toUTCString() : undefined;

  const items = posts
    .map((post) => {
      const url = absoluteUrl(localizePath(locale, post.permalink));
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.summary.text)}</description>
      <content:encoded>${cdata(absolutize(post.html))}</content:encoded>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(format(getDictionary(locale).blog.feedTitle, { name: profile.name }))}</title>
    <link>${absoluteUrl(localizePath(locale, "/blog"))}</link>
    <description>${escapeXml(profile.blog.description)}</description>
    <language>${intlLocale[locale]}</language>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${lastBuild ? `    <lastBuildDate>${lastBuild}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}


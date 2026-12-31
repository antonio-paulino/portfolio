import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import { defineCollection, defineConfig, s } from "velite";
import { defaultLocale, isLocale, type Locale } from "./src/i18n/locales";
import { parseInline, toPlainText } from "./src/lib/inline-markdown";
import { profileSchema } from "./src/lib/profile-schema";
import { placeSchema, tripSchema } from "./src/lib/travel-schema";
import { gallerySlide } from "./src/lib/gallery-schema";
import { remarkImages } from "./src/lib/remark-images";
import { veliteResolver } from "./src/lib/velite-assets";
import { brokenLink, internalLinks } from "./src/lib/internal-links";
import { navigation } from "./src/config/site";
import rehypeHeadingAnchors from "./src/lib/rehype-heading-anchors";
import rehypeMermaidRaw from "./src/lib/rehype-mermaid-raw";

/** Where linked files and images go (`public/static/photo-1a2b3c.jpg`), shared with `remarkImages`. */
const assets = { name: "[name]-[hash:6].[ext]", base: "/static/" } as const;

const prettyCode: PrettyCodeOptions = {
  // Low-saturation GitHub themes, both written on every token (code.css picks the one
  // for the current theme); their backgrounds are dropped so blocks sit on `surface`.
  theme: { dark: "github-dark-default", light: "github-light-default" },
  keepBackground: false,
  defaultLang: "plaintext",
};

/** A short frontmatter string with inline markdown (`code`, **strong**, *em*): `{ text, tokens }`. */
const inline = (max: number) =>
  s
    .string()
    .max(max)
    .transform((value) => {
      const tokens = parseInline(value);
      return { text: toPlainText(tokens), tokens };
    });

/**
 * The language of a post or project comes from its folder: `blog/<slug>.mdx` is English
 * (the default), `blog/pt/<slug>.mdx` its Portuguese translation, with the same slug.
 */
const localeOf = (path: string): Locale => {
  const folder = path.split("/").at(-2) ?? "";
  return isLocale(folder) ? folder : defaultLocale;
};

/** Root-relative links in the MDX body (`meta.content` is the raw source), checked in `prepare`. */
const links = () =>
  s.custom<string | undefined>((value) => value === undefined).transform((_, ctx) => {
    const { content } = (ctx as unknown as { meta: { content?: string } }).meta;
    return internalLinks(content ?? "");
  });

/** Routes outside the collections that content may link to (folder paths, no language). */
const staticRoutes = ["/", "/travel", "/feed.xml", ...navigation.map((item) => item.href)];

/** Slugs repeat across languages, so uniqueness is checked per language in `prepare`. */
const slug = s.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Expected a lowercase slug");

const posts = defineCollection({
  name: "Post",
  pattern: "blog/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(120),
      slug,
      path: s.path(),
      date: s.isodate(),
      // Optional last substantive revision; shown as "Updated …" and used for lastModified.
      updated: s.isodate().optional(),
      summary: inline(280),
      tags: s.array(s.string()).default([]),
      draft: s.boolean().default(false),
      // Optional slides under the header, as on a project (photos, screenshots, diagrams).
      gallery: s.array(gallerySlide).default([]),
      // Optional downloadable PDF (a paper the post is based on), a file in public/; `lang` if it differs from the post.
      pdf: s
        .object({
          src: s.string().regex(/^\/[\w./-]+\.pdf$/, "Expected a path in public/ such as /papers/my-paper.pdf"),
          lang: s.enum(["en", "pt"]).optional(),
        })
        .optional(),
      // { readingTime (minutes), wordCount } computed from the MDX body
      metadata: s.metadata(),
      // Heading tree (h2 → h3) for the article's sticky index.
      toc: s.toc({ maxDepth: 3 }),
      links: links(),
      body: s.mdx(),
      // Plain HTML of the same body for the RSS feed and the search (no MDX components, no highlighting).
      html: s.markdown(),
    })
    .transform(({ path, ...data }) => ({
      ...data,
      locale: localeOf(path),
      permalink: `/blog/${data.slug}`,
      readingTime: Math.max(1, data.metadata.readingTime),
      // The file's size in bytes (0 when it is missing: `prepare` then fails the build).
      pdf: data.pdf && { ...data.pdf, bytes: pdfBytes(data.pdf.src) },
    })),
});

type Linked = { slug: string; locale: string; links: string[]; blogSlug?: string };

/** Fails the build on an internal link (or a project's `blogSlug`) that points nowhere. */
function checkLinks(posts: readonly Linked[], projects: readonly Linked[]) {
  const routes = new Set([
    ...staticRoutes,
    ...posts.map((post) => `/blog/${post.slug}`),
    ...projects.map((project) => `/projects/${project.slug}`),
  ]);
  const known = { routes, publicFile: (path: string) => existsSync(join(process.cwd(), "public", path)) };
  for (const [name, list] of [["blog", posts], ["projects", projects]] as const) {
    for (const entry of list) {
      const where = `${name}/${entry.locale}/${entry.slug}`;
      for (const href of entry.links) {
        const problem = brokenLink(href, known);
        if (problem) throw new Error(`${where}: broken link ${problem}`);
      }
      if (entry.blogSlug && !routes.has(`/blog/${entry.blogSlug}`)) {
        throw new Error(`${where}: blogSlug "${entry.blogSlug}" is not a post`);
      }
    }
  }
}

/** Size of a file in public/, or 0 if it does not exist. */
const pdfBytes = (src: string) => {
  const file = join(process.cwd(), "public", src);
  return existsSync(file) ? statSync(file).size : 0;
};

const projects = defineCollection({
  name: "Project",
  pattern: "projects/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(80),
      slug,
      path: s.path(),
      order: s.number().int(),
      /** What it is, in a few words: the project's cell on the home page. */
      tagline: s.string().min(1).max(60),
      summary: inline(320),
      tags: s.array(s.string()).default([]),
      repoUrl: s.string().url().optional(),
      blogSlug: s.string().optional(),
      /** Optional: a project with no visuals shows text only, with no frame. */
      gallery: s.array(gallerySlide).default([]),
      metadata: s.metadata(),
      // Heading tree (h2 → h3) for the page's sticky index.
      toc: s.toc({ maxDepth: 3 }),
      links: links(),
      body: s.mdx(),
      // Plain HTML of the same body, for the search.
      html: s.markdown(),
    })
    .transform(({ path, ...data }) => ({
      ...data,
      locale: localeOf(path),
      permalink: `/projects/${data.slug}`,
      readingTime: Math.max(1, data.metadata.readingTime),
    })),
});

/** `content/profile.yaml`: a single document (identity and page copy, per locale). */
const profile = defineCollection({
  name: "Profile",
  pattern: "profile.yaml",
  single: true,
  schema: profileSchema,
});

/** `content/travel/places.yaml`: every place the owner has travelled to (name, country, coordinates). */
const places = defineCollection({
  name: "Place",
  pattern: "travel/places.yaml",
  schema: placeSchema,
});

/** `content/travel/trips.yaml`: the trips, each a date range and the places visited. */
const trips = defineCollection({
  name: "Trip",
  pattern: "travel/trips.yaml",
  schema: tripSchema,
});

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: assets.base,
    name: assets.name,
    clean: true,
  },
  collections: { posts, projects, profile, places, trips },
  // Cross-file checks Zod cannot express: one post or project per slug and language,
  // every translation has an English original, every internal link and `blogSlug`
  // resolves, place ids are unique, and every trip goes to known places (and ends after
  // it starts). Throwing fails `velite build`.
  prepare: ({ posts, projects, profile, places, trips }) => {
    for (const [name, list] of [["blog", posts], ["projects", projects]] as const) {
      const seen = new Set<string>();
      for (const { slug, locale } of list) {
        if (seen.has(`${locale}/${slug}`)) throw new Error(`${name}: two ${locale} files use the slug "${slug}"`);
        seen.add(`${locale}/${slug}`);
      }
      for (const { slug, locale } of list) {
        if (!seen.has(`${defaultLocale}/${slug}`)) throw new Error(`${name}/${locale}/${slug}: no ${defaultLocale} original`);
      }
    }
    for (const { slug, locale, pdf } of posts) {
      if (pdf && pdf.bytes === 0) throw new Error(`blog/${locale}/${slug}: pdf "${pdf.src}" is not in public/`);
    }
    checkLinks(posts, projects);
    const { project: featured } = profile.home.featured;
    if (!projects.some(({ slug }) => slug === featured)) {
      throw new Error(`profile.yaml: home.featured.project "${featured}" is not a project`);
    }
    for (const { blogSlug } of profile.about.activities) {
      if (blogSlug && !posts.some(({ slug }) => slug === blogSlug)) {
        throw new Error(`profile.yaml: about.activities blogSlug "${blogSlug}" is not a post`);
      }
    }
    const placeIds = new Set<string>();
    for (const place of places) {
      if (placeIds.has(place.id)) throw new Error(`places.yaml: duplicate id "${place.id}"`);
      placeIds.add(place.id);
    }
    for (const trip of trips) {
      const when = trip.start.slice(0, trip.precision === "year" ? 4 : 7);
      for (const id of trip.places) {
        if (!placeIds.has(id)) throw new Error(`trips.yaml: the trip of ${when} goes to "${id}", which is not in places.yaml`);
      }
    }
  },
  mdx: {
    // `remarkImages` copies linked files itself and also measures images (next/image sizes).
    copyLinkedFiles: false,
    remarkPlugins: [[remarkImages, { resolve: veliteResolver(assets) }]],
    // Order matters: heading ids first (same github-slugger as `s.toc()`), then the
    // appended `#` anchors; mermaid blocks are set aside before highlighting.
    rehypePlugins: [
      rehypeSlug,
      rehypeHeadingAnchors,
      rehypeMermaidRaw,
      [rehypePrettyCode, prettyCode],
    ],
  },
});

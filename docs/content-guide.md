# Content Guide

All site content lives under `content/` (MDX posts and projects, plus `profile.yaml`, `travel/places.yaml` and `travel/trips.yaml`), validated by the schemas in [`velite.config.ts`](../velite.config.ts). An invalid frontmatter field fails `velite build`, and therefore both `npm run dev` and `npm run build`, with a message naming the file and the field.

For how the pipeline works internally, see [architecture.md](architecture.md).

## Languages

Every post and project is written in English first, as `content/blog/<slug>.mdx` or `content/projects/<slug>.mdx`. Its Portuguese translation is a second file with the **same slug** in a `pt/` folder: `content/blog/pt/<slug>.mdx`, `content/projects/pt/<slug>.mdx`. It carries the full frontmatter, translated where it is text (`title`, `summary`, `tags`, gallery `alt` and `caption`).

- `/pt/…` pages show the translation when there is one, and the English file otherwise. An untranslated page says so in its meta line ("Ainda sem tradução: em English") and is marked `lang="en"`.
- Every slug exists in both languages, so the URLs, the sitemap and the `hreflang` links stay the same.
- The build fails on two files with the same slug in one language, or on a translation without an English original.
- A draft translation falls back to the English post until it is published.

## Posts

A post is one file per language (see above). It is published at `/en/blog/<slug>` and `/pt/blog/<slug>`; a bare `/blog/<slug>` redirects to the visitor's language.

```mdx
---
title: Exploring Compose Multiplatform Across Desktop and Android
slug: exploring-compose-multiplatform
date: 2026-10-14
summary: Notes from sharing a single `Compose` UI layer between an Android app and a desktop client.
tags: [Kotlin, Compose Multiplatform, Android, Desktop]
---

Body in MDX…
```

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | string, max 120 chars | yes | Page title, `<title>` and OpenGraph card. |
| `slug` | slug | yes | Unique among the posts of one language; the translation uses the same one. Used in the URL. Lowercase letters, digits and hyphens. |
| `date` | ISO date (`YYYY-MM-DD`) | yes | Sort key (newest first); shown on the page, in the feed and the sitemap. |
| `summary` | inline markdown, max 280 chars | yes | Supports `` `code` ``, `**strong**` and `*em*`. The plain-text version is used for metadata. |
| `tags` | string[] | no, default `[]` | Shown as monospace tags; used by the tag filter on `/blog`. |
| `updated` | ISO date | no | Last substantive revision. Shown as "Updated …" next to the date, and used as `lastModified` in the sitemap, `dateModified` in JSON-LD and `article:modified_time`. |
| `pdf` | `{ src, lang? }` | no | A downloadable PDF, such as the paper a post is based on. `src` is a path in `public/` (`/papers/my-paper.pdf`); a missing file fails the build. `lang` (`en` or `pt`) is the PDF's language when it differs from the post. The post header then shows two pills, "View PDF" (opens it in a new tab in the browser's own viewer) and "Download", with the size, plus "in English" / "em inglês" on the other language's page. |
| `gallery` | slide[] | no, default `[]` | The same slides as a project's (see [Gallery slides](#gallery-slides)), shown in a full-width band under the post header. |
| `draft` | boolean | no, default `false` | In builds, `true` removes the post from every listing, route, the feed and the sitemap. In `npm run dev` drafts are shown with a `Draft` badge (and `noindex`) so they can be reviewed. |

Computed by Velite:

- `locale`: `en`, or `pt` for a file in `blog/pt/`.
- `permalink`: `/blog/<slug>`, without a language. Links built from it get the active language when they render.
- `readingTime`: minutes, at least 1.
- `toc`: the h2 → h3 tree. When a post has two or more headings, it feeds the "On this page" index.

## Projects

A project is one file per language, `content/projects/<slug>.mdx` (and `content/projects/pt/<slug>.mdx`). It is listed on `/projects`, and its MDX body is the case study at `/projects/<slug>` (both under `/en` and `/pt`).

```mdx
---
title: CodeRunner
slug: coderunner
order: 3
tagline: Remote code execution
summary: A remote code execution platform built with `Java`, `Docker`, `Redis` and `gRPC`.
tags: [Java, Docker, Redis, gRPC]
repoUrl: https://github.com/<owner>/<repo>
blogSlug: distributed-workers-grpc-docker
gallery:
  - type: diagram
    diagramId: coderunner
    alt: CodeRunner architecture
    caption: fig. 01 · clients, ManagerServer, RunServers and Redis
  - type: image
    src: ../images/coderunner/cli.png
    alt: The command-line client running a job
    caption: fig. 02 — cli
---

Case study in MDX…
```

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `title` | string, max 80 chars | yes | |
| `slug` | slug | yes | Unique among the projects of one language; used in the URL. |
| `order` | integer | yes | Sort key on `/projects` and in the home grid, ascending. |
| `tagline` | string, max 60 chars | yes | What it is, in a few words. Shown in the project's cell on the home page. A project also needs a drawing in `src/components/diagrams/ProjectSketch.tsx` (home grid and `/projects`); without one its panel is empty. |
| `summary` | inline markdown, max 320 chars | yes | Same inline syntax as post summaries. |
| `tags` | string[] | no, default `[]` | |
| `repoUrl` | URL | no | Link to the source repository. |
| `blogSlug` | string | no | Slug of a related post, shown as a write-up link. |
| `gallery` | slide[] | no, default `[]` | See below. Shown in a full-width band under the header of the project page, not on `/projects`. The home page shows the first slide of the featured project. Without slides, the band shows the project's own drawing. |

Computed: `locale`, `permalink` (`/projects/<slug>`), `readingTime` and `toc` (h2 and h3 headings, for the "On this page" index).

The cell on the home page also has a small line drawing, picked by slug in `src/components/diagrams/ProjectSketch.tsx`. The grid shows the first six projects by `order` (after the featured one), so each of those needs a drawing; without it the panel stays empty. Spread the blue parts from `sketch-parts.ts` (`wire` for the path, `piece(n)` / `point(n)` for what it carries, in order) so they draw themselves on hover.

### Gallery slides

`gallery` is a discriminated union on `type`. With a single slide, the carousel hides its controls.

- **`type: diagram`**: `diagramId` (`coderunner` or `instant-messaging`), `alt`, and optional `caption`. It renders one of the inline SVG diagrams in `src/components/diagrams/`.
  - To add a diagram, create the component.
  - Then add its id to the `diagramId` enum in `velite.config.ts`, and add a `case` to the switch in `src/components/gallery/GallerySlideView.tsx`.
- **`type: image`**: `src`, `alt` (required, non-empty), optional `caption` and `fit`.
  - `src` is a photo or screenshot, either next to the MDX file or in `public/` (see [Where images live](#where-images-live)). The build reads its size and makes a small blurred placeholder; a missing file fails the build.
  - The image is rendered with `next/image` in a 16:9 frame. `fit: cover` (the default) fills the frame and crops the edges; `fit: contain` shows the whole image on the frame's surface, for portrait phone screenshots or anything that must not be cropped.
  - Posts accept the same `gallery`; it is shown under the post header.

## Travel: places and trips

The travel page (`/en/travel`, `/pt/viagens`) reads two files in `content/travel/`. With an empty list (`[]`), the page says there is nothing logged yet.

### Places

Every place you have travelled to (a city, a town, a spot) is written once in [`content/travel/places.yaml`](../content/travel/places.yaml):

```yaml
- id: sofia
  name: Sofia
  country: BG
  lat: 42.70   # example: copy the real coordinates from a map
  lon: 23.32
```

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | lowercase letters, digits and hyphens | yes | Unique; a duplicate fails the build. Trips refer to it. |
| `name` | string, max 60 chars, or one per language (`{ en: Munich, pt: Munique }`) | yes | Shown in the list, the map, its popup and the trip rows. |
| `country` | ISO 3166-1 alpha-2 code (`BG`, `HR`) | yes | The page writes the country's name in each language. |
| `lat`, `lon` | decimal degrees | yes | Place the marker on the map. |

A place with at least one logged trip is a filled dot, shown with "N trips · since YYYY"; one without, a ring marked "Visited". The map loads only when the visitor presses "Show map" or picks a place name, which flies it there.

### Trips

[`content/travel/trips.yaml`](../content/travel/trips.yaml):

```yaml
- start: 2025-07
  end: 2025-08
  places: [sofia, plovdiv]
  title:
    en: Balkans by train
    pt: Balcãs de comboio
  note:
    en: A short line about the trip.
    pt: Uma linha curta sobre a viagem.
```

A trip through two places or more can be drawn as a route on the map, in the order of `places`.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `start` | a month (`2025-11`) or a year (`2024`) | yes | Days are not logged. Use the year alone when the month is not known. Sort key (newest first) and the year the trip is listed under. The row shows the month alone ("November" / "novembro") under its year, and nothing when only the year is known. |
| `end` | same form as `start` | no | For a trip over several months or years: the row shows "July – August" / "julho – agosto", with the years when it ends in another one. Before `start`, or in a different form, fails the build. |
| `places` | place ids, at least one | yes | In the order visited; an unknown id fails the build. A place listed twice counts once for that trip. |
| `title` | `{ en, pt }`, max 80 chars each | no | Shown above the place names. |
| `note` | `{ en, pt }`, max 280 chars each | no | Both languages are required when present. |

## Writing the body

Posts and project case studies share the same MDX pipeline and components.

- **Links.** Write site links without a language: `[the CodeRunner case study](/projects/coderunner)`. The reader's language is added when the page renders. Links to other sites open in a new tab.
- **Headings.** h2 and h3 get ids and a `#` anchor that appears on hover or focus. In posts, they also populate the "On this page" index.
- **Code.** Fenced blocks are highlighted at build time and get a copy button. Use a language tag such as ` ```kotlin ` or ` ```ts `; it is shown as a small label in the block's top-right corner (`plaintext` / `text` are not labelled). Add a file name with ` ```kotlin title="build.gradle.kts" `, rendered as a caption strip above the block.
- **Related posts.** Posts sharing at least one tag are listed under "Related" at the end of a post (up to three, most shared tags first). The previous/next posts are left out, since the pager already links them.
- **RSS.** Each language has its feed (`/en/feed.xml`, `/pt/feed.xml`). It carries the full article as plain HTML (`content:encoded`), compiled separately from the MDX body: MDX components such as `<Figure>` are not rendered there, and Mermaid fences appear as their source.

### Mermaid diagrams

A fence tagged `mermaid` renders as a diagram, themed with the site palette, and can be expanded in the lightbox:

````mdx
```mermaid
flowchart LR
  client[Client] -->|gRPC| coordinator[Coordinator]
  coordinator --> worker1[Worker 1]
  coordinator --> worker2[Worker 2]
```
````

````mdx
```mermaid
sequenceDiagram
  participant App
  participant API
  App->>API: GET /objects/{id}
  API-->>App: 200 OK
```
````

The source is not syntax-highlighted. While Mermaid loads on the client, or if the diagram fails to parse, the raw source is shown as a plain code block. Check the diagram in `npm run dev` before publishing.

### Tables

GitHub-flavoured Markdown tables work in posts and projects. They use the prose table styles, and on narrow screens a wide table scrolls sideways inside the reading column instead of widening the page.

### Images and `<Figure>`

Photos and screenshots work in every post and project body, and in `gallery` slides.

#### Where images live

Either place works, in the body and in the gallery:

- **Next to the content (recommended)**: `content/blog/images/<slug>/` or `content/projects/images/<slug>/`, referenced with a path relative to the MDX file. From `content/blog/<slug>.mdx` that is `./images/<slug>/photo.jpg`; from the translation in `pt/`, `../images/<slug>/photo.jpg`. The build copies the file to `public/static/` with a content hash in its name (`photo-1a2b3c.jpg`), so a changed photo gets a new URL. `public/static/` is generated and git-ignored.
- **In `public/`**: a file in `public/images/…` or `public/screenshots/…` is referenced from the site root (`/images/<slug>/photo.jpg`), the same path in both languages.

Use `.jpg`, `.png`, `.webp`, `.avif`, `.gif` or `.svg`. Export photos at about 2000px on the long side: the build reads every image's size and makes a tiny blurred placeholder, and `next/image` serves resized copies in a modern format, so the original's weight only matters for the repository.

#### In a body

There are two ways to place an image in a body. Both render a framed image that reserves its space before it loads (no layout shift), shows the blurred placeholder while loading, and opens in the lightbox. An image is never enlarged past its own size, and a portrait photo is limited to 75% of the screen height and centred.

**Markdown image.** The optional title becomes the caption:

```mdx
![What the photo shows](./images/<slug>/photo.jpg "fig. 01 — caption")
```

**`<Figure>`** is a block-level element with the same result. The size is filled in by the build; `width` and `height` are only needed for an image the build cannot read (a remote URL):

```mdx
<Figure src="./images/<slug>/photo.jpg" alt="What the photo shows" caption="fig. 01 — caption" />
```

Remote images (`https://…`) are not measured or copied; they also need their host added to `img-src` in the CSP, and `next.config.ts` `images.remotePatterns`. Prefer a local copy.

Always write meaningful `alt` text. It is also the label of the expand button.

## Profile: `content/profile.yaml`

Your personal details and all page copy that is not a post or project live in one file, [`content/profile.yaml`](../content/profile.yaml). Edit it like any content: Velite validates it at build time, and an invalid or missing field fails the build with the field's name.

Text that visitors read is written once per language, with both `en` and `pt` required:

```yaml
role:
  en: Computer Science and Engineering student
  pt: Estudante de Engenharia Informática
```

| Key | Language | Purpose |
| --- | --- | --- |
| `name` | — | Your name: `/about`, the footer, metadata, OpenGraph cards and JSON-LD. |
| `email` | — | Public contact address; `mailto` is derived from it. Used by `/about`, the top bar, the ⌘K menu and JSON-LD. |
| `links.github`, `links.linkedin` | — | Profile URLs for the top bar, `/about` and the ⌘K menu. |
| `country` | — | ISO 3166 code (`PT`), used in the JSON-LD `Person`. |
| `timeZone` | — | IANA time zone (`Europe/Lisbon`) for the clock in the top bar. |
| `location`, `role` | per locale | The clock's label (location), `/about` header, OpenGraph cards (role in the header, location in the footer of cards without tags), JSON-LD. |
| `title`, `description` | per locale | Default `<title>`, meta description and the web manifest. |
| `home.title`, `home.subtitle` | per locale | The hero on `/`. |
| `home.featured` | `project` — / `summary` per locale | The project shown large on the home page: its slug (an unknown one fails the build) and a line or two about it. |
| `home.ogDescription`, `home.ogTags` | per locale / — | The home page OpenGraph card. |
| `work.intro`, `blog.intro` | per locale | The line under the `/projects` and `/blog` headings. |
| `travel.title`, `travel.intro`, `travel.description` | per locale | The travel page's heading, its intro line and its meta description (also the OG card). |
| `work.description`, `blog.description`, `about.description` | per locale | Meta descriptions (the blog's is also the RSS channel description). |
| `about.languages` | per locale | Spoken languages under your name. |
| `about.opening` | per locale | The first line of "Who I am", set large. Like the rest of the page, in words someone who doesn't program understands. |
| `about.introduction` | per locale | A list of paragraphs under it. |
| `about.focus` | per locale | "What I can do" (`title`, `description` and `drawing`: `compose`, `multiplatform`, `backend` or `distributed`, from `src/components/diagrams/FocusSketch.tsx`). Shown as cells, up to four a row, in this order. A new drawing goes in that file and in the enum in `src/lib/profile-schema.ts`. |
| `about.technologies` | per locale (`title`) | Languages and tools under the cells, in groups (`title`, `items`; the names are not translated). |
| `about.studies` | per locale, plus dates | `title`, `place`, optional `description`, `start` and optional `end`. Shown under Education. |
| `about.activities` | per locale, plus dates | Optional list: `title`, optional `place`, optional `description`, optional `note` (a short line such as a grade), optional `blogSlug` (a post about it; an unknown one fails the build), `start` and optional `end`. Shown under Activities. |

Dates in both lists are a month (`2022-09`) or a year (`2023`). `end: present` marks an ongoing entry; leave `end` out for a single month or year. An `end` before `start` fails the build. The page sorts each list itself: the latest start first and, of two that started together, the one that lasts longer. They show as `2022 – 2026`, `2023 – Present` / `2023 – Atual`, or `May 2026` / `maio de 2026`.
| `about.contact` | per locale | The text of the Contact section. |

Placeholder contact details (an `@example.com` email, a LinkedIn URL without `/in/`) are left out of the JSON-LD.

Pages under `/en` use the `en` values and pages under `/pt` the `pt` ones. The web manifest, which has no language, uses English.

### Interface strings

Buttons, labels, accessible names and the 404/error pages are not personal copy, so they live in code: [`src/i18n/dictionaries/en.ts`](../src/i18n/dictionaries/en.ts) and [`pt.ts`](../src/i18n/dictionaries/pt.ts). `pt.ts` must have exactly the same keys as `en.ts` (a missing or extra key fails the type check), and `{placeholders}` such as `{minutes} min read` must match in both.

### Public URL

[`src/config/site.ts`](../src/config/site.ts) holds only technical settings: `siteUrl`, `absoluteUrl(path)` and the `navigation` entries of the nav pill. Set the production origin in `.env`, copied from `.env.example`, or in your host's environment:

```bash
NEXT_PUBLIC_SITE_URL=https://example.com
```

Without it, the site falls back to `http://localhost:3000`. A trailing slash is stripped.

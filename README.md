# António Paulino — Portfolio

Personal portfolio and technical blog of António Paulino, Computer Science and Engineering student in Portugal. The site is statically generated and editorial: plain typography, thin 1px rules and a restrained navy palette, in a dark and a light theme. Blue is reserved for links, focus and highlights.

The production URL is set through `NEXT_PUBLIC_SITE_URL` (see [Getting Started](#getting-started)).

## Tech Stack

- **Next.js 16** (App Router), configured in [`next.config.ts`](next.config.ts):
  - `cacheComponents: true` with `partialPrefetching: true`: every known post and project is prerendered with `generateStaticParams`.
  - `reactCompiler: true`: memoization is handled by the React Compiler, not by hand.
- **TypeScript** in `strict` mode.
- **Tailwind CSS v4**:
  - Design tokens are declared once with `@theme static` in `src/app/globals.css`.
  - Long-form styles live in `@tailwindcss/typography`, plus a custom `prose-editorial` utility.
- **Velite** for typed MDX content. Collections are validated with Zod at build time.
  - Code blocks are highlighted by `rehype-pretty-code` + Shiki (`github-dark-default` / `github-light-default`, following the theme).
  - Mermaid diagrams are extracted before highlighting and rendered on the client.
- **`@mui/icons-material`** for icons. Each icon is imported directly from its own module, and `optimizePackageImports` keeps the bundle tree-shaken.
- **Motion** (`motion/react`) for the sliding nav highlight and the gallery crossfade; page transitions and section fades are plain CSS. All of it respects `prefers-reduced-motion`.

## Key Features

- **No hardcoded copy**: your details and page text live in `content/profile.yaml` (validated, with English and Portuguese versions), and interface strings in typed `en`/`pt` dictionaries.
- **English and Portuguese**: every page exists under `/en` and `/pt`, all prerendered.
  - A bare URL such as `/` or `/blog/<slug>` redirects to the visitor's language: a language picked earlier, else the browser's, else English.
  - An EN / PT switch (top bar on desktop, the mobile menu) and the ⌘K menu open the same page in the other language.
  - Each page declares its translations with `hreflang`, and the sitemap lists both.
  - Page addresses are translated too (`/en/about` ↔ `/pt/sobre`, `/en/projects` ↔ `/pt/projetos`), from one map in `src/i18n/locales.ts`.
  - Posts and projects are translated file by file (`content/blog/pt/<slug>.mdx`); one without a translation is shown in English, and says so.
- **Typed content collections**: `posts` and `projects` are MDX files with Zod-validated frontmatter; `places` and `trips` are validated YAML lists, cross-checked at build time.
  - Computed fields: permalinks, reading time and a heading table of contents.
  - Project and post galleries are a discriminated union, either an inline SVG diagram or an image (cropped or shown whole).
  - Images in bodies and galleries are measured at build time (size and a blurred placeholder) and served with `next/image`, so they never shift the layout.
- **Mermaid diagrams**: written as ` ```mermaid ` fences and rendered on the client with a custom theme that uses the site palette.
- **Mobile dock**: on phones the navigation pill sits at the bottom, like an app's tab bar: an icon and a name per page. Its last tab, Menu, opens a small panel (native `popover`) with search (the ⌘K menu), the language, the theme and the social links.
- **Themes**: System, Light or Dark, from a button in the top bar, the mobile menu or ⌘K. The choice is remembered and applied before the first paint; code, Mermaid diagrams and the map follow it.
- **Lightbox**: images, gallery frames and diagrams open in a viewer built on the native `<dialog>` element.
  - It closes on `Esc` or a backdrop click.
  - It has a 1×/1.5× zoom toggle and locks page scroll while open.
- **Travel**: a personal page outside the main navigation (`/en/travel`, `/pt/viagens`, linked from `/about` and ⌘K).
  - An interactive map of the places I've travelled to: [MapLibre GL](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/) vector tiles (OpenStreetMap data) in a dark style built from the site palette, with names in the page's language.
  - Before it loads, the places are drawn at their real coordinates in plain SVG. Nothing is fetched until the visitor presses "Show map" or picks a place name, which flies the map there. Zooming needs Ctrl/⌘ + scroll (two fingers on touch), so the page still scrolls normally.
  - Every place by country, with the years I went, then a log of the trips by year: months, places, countries and an optional note.
- **Search**: `⌘K` / `Ctrl+K` opens a keyboard-driven search of pages, projects, posts and contact actions. It also looks inside the text of the posts, the projects, About and Travel, shows the words around the match and opens the page at that section.
  - It is a native `<dialog>` with an ARIA combobox and listbox.
- **Reading pages**: posts and case studies get a reading-progress bar and copy buttons on code blocks.
  - Both get a sticky "On this page" index on wide screens and previous/next links.
- **OpenGraph cards**: generated with `next/og` for the home page, every post and every project, set in Inter (TTFs bundled in `src/assets/fonts/` under the SIL Open Font License).
- **Feeds and SEO**:
  - An RSS 2.0 feed per language (`/en/feed.xml`, `/pt/feed.xml`), with the full text of each post. The old `/feed.xml` redirects to the English one.
  - `sitemap.xml` and `robots.txt`.
  - JSON-LD: `Person` site-wide, `BlogPosting` on posts.
  - An SVG monogram favicon (`src/app/icon.svg`) and a web manifest whose theme color is the canvas color.
- **Security headers**: `next.config.ts` sends these on every route:
  - A `Content-Security-Policy` that locks scripts, styles, images, fonts and connections to the site's own origin (plus the map tiles on `tiles.openfreemap.org`) and forbids framing. It works without nonces, so every page stays prerendered.
  - `X-Content-Type-Options: nosniff`.
  - `X-Frame-Options: DENY`.
  - A strict-origin `Referrer-Policy`.
  - A `Permissions-Policy` that disables camera, microphone, geolocation, payment and USB.
  - `Strict-Transport-Security` (two years) and `Cross-Origin-Opener-Policy: same-origin`.
  - The CSP also sets `script-src-attr 'none'`, so inline event-handler attributes never run.
  - Browsers report CSP violations to `/api/csp-report`, which logs one short line per violation.
- **Vulnerability reporting**: `/.well-known/security.txt` (RFC 9116), generated from the profile.
- **Contact form** on `/about`: a Server Action validates the message, filters bots (Cloudflare Turnstile, loaded only when the form comes into view, plus a hidden honeypot field, a minimum fill time and 5 messages per IP per hour) and sends it through Resend's HTTP API as a small HTML card (everything typed is escaped) with a plain-text version, with the visitor as reply-to. It works without JavaScript.
- **Dependencies**: `npm audit` runs in CI and fails on high or critical issues. Dependabot opens weekly npm and monthly GitHub Actions update PRs.
- **Tests**: Vitest unit tests for the pure logic (inline-markdown parser, command filter, search matching, Mermaid rehype plugin, post helpers, feed helpers, profile localization, dictionary parity, date formatting, language negotiation, localized and translated URLs and the travel helpers), and a dependency-free smoke test that serves the production build and checks every route in both languages, status code, security header and language redirect.
- **Content checks**: the content build fails on an internal link (`/blog/<slug>`, `/projects/<slug>`, a page or a file in `public/`) or a project `blogSlug` that points nowhere.
- **CI**: GitHub Actions runs a dependency audit, lint, type-check, unit tests, build, a first-load JavaScript budget (320 KB gzipped per page) and the smoke test on Node 22, and fails if any `.ts`/`.tsx` file in `src/` exceeds 200 lines. Actions are pinned by commit SHA. It runs on every push to `main` and on every pull request.

## Project Structure

```text
.
├── .github/
│   └── workflows/ci.yml   # lint, type-check, tests, build, smoke test, 200-line file limit
├── content/
│   ├── blog/              # posts: one .mdx file per post
│   ├── travel/            # places.yaml and trips.yaml: places I've travelled to, and the trips
│   ├── projects/          # case studies: one .mdx file per project, with gallery frontmatter
│   └── profile.yaml       # your details and page copy, in English and Portuguese
├── docs/                  # architecture notes and content guide
├── public/
│   └── images/            # optional: images referenced from the site root (/images/…); or keep them in content/
├── src/
│   ├── app/               # [lang]/: /, /about, /projects, /projects/[slug], /blog, /blog/[slug], /travel,
│   │                      # feed.xml, OpenGraph images, 404 and error boundary; at the root:
│   │                      # sitemap, robots, manifest, icon.svg, global 404 and global-error
│   ├── assets/fonts/      # Inter TTFs and their license, for the OpenGraph cards
│   ├── components/
│   │   ├── about/         # /about header, CV rows, focus cells, contact form
│   │   ├── map/           # the plotted places, the on-demand MapLibre map, ShowOnMap buttons
│   │   ├── travel/        # map points, country cells and trip log
│   │   ├── article/       # reading-page header, body, progress bar, pager
│   │   ├── command/       # the search: desktop window, mobile/ for phones
│   │   ├── diagrams/      # inline SVG diagrams and the project sketches
│   │   ├── home/          # home page: hero, featured project, project grid, latest posts
│   │   ├── gallery/       # project gallery carousel, controls and slides
│   │   ├── mdx/           # MDX element overrides: code blocks, Mermaid, images
│   │   ├── motion/        # MotionProvider and FadeIn
│   │   ├── nav/           # top-bar clock, language switch, ⌘K button, nav highlight hook
│   │   ├── theme/         # theme button, no-flash script, theme hooks
│   │   └── ui/            # shared primitives: Frame, PageHeader, TextLink, TagList, Lightbox, …
│   ├── config/
│   │   └── site.ts        # public URL and navigation
│   ├── i18n/              # locales, en/pt dictionaries, language negotiation, LocaleLink
│   ├── proxy.ts           # redirects bare URLs to the visitor's language
│   ├── lib/               # content accessors, commands, feed helpers, JSON-LD, OG card, rehype plugin
│   └── styles/            # prose.css, code.css, signature.css and map.css, imported by globals.css
├── scripts/
│   ├── copy-maplibre-worker.mjs  # copies MapLibre's worker to public/maplibre/ before dev and build
│   ├── bundle-budget.mjs  # first-load JS budget per page
│   └── smoke.mjs          # route smoke test against `next start`
├── tests/
│   └── unit/              # Vitest unit tests
├── next.config.ts
├── velite.config.ts       # collection schemas and the MDX pipeline
└── vitest.config.mts
```

Velite writes its output to `.velite/`, which is git-ignored and imported as `@content`.

## Getting Started

Requirements: Node.js 22 (`engines` in `package.json`, the same version as CI) and npm.

```bash
npm install
cp .env.example .env
```

Set the public origin of the site in `.env`. It feeds `metadataBase`, canonical URLs, the sitemap, the RSS feed and JSON-LD. Without it, the site falls back to `http://localhost:3000`.

```bash
NEXT_PUBLIC_SITE_URL=https://example.com
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Builds the Velite collections, then starts `next dev`. Velite keeps watching `content/` while the server runs. |
| `npm run build` | Runs `velite build && next build`, producing a production build with every page prerendered. |
| `npm start` | Serves the production build. |
| `npm run lint` | Runs ESLint. |
| `npm test` | Runs the Vitest unit tests (needs `.velite/`: run `npm run content` first on a fresh clone). |
| `npm run test:smoke` | Serves the production build on port 3100 and checks every route. Run it after `npm run build`. |
| `npm run test:bundle` | Fails if any prerendered page loads more than 320 KB of gzipped JavaScript up front. Run it after `npm run build`. |
| `npm run content` | Rebuilds the Velite collections only. |

Type-checking with `npx tsc --noEmit` needs `.velite/` to exist. On a fresh clone, run `npm run content` first.

## Authoring Content

Content changes need no code changes: add an MDX file, and the routes, sitemap, feed, command palette and OpenGraph images pick it up.

- **Links**: write site links without a language (`/blog/<slug>`, `/about`); the active one is added when the page renders.
- **Posts**: create `content/blog/<slug>.mdx` with `title`, `slug`, `date`, `summary` and `tags`, and its Portuguese version as `content/blog/pt/<slug>.mdx` (same slug). Set `draft: true` to keep a post out of every build; `npm run dev` still shows it, marked as a draft.
- **Projects**: create `content/projects/<slug>.mdx` with `title`, `slug`, `order`, `tagline`, `summary`, `tags`, and optionally `repoUrl`, `blogSlug` and `gallery` slides (shown on the project page; `/projects` lists every project with a small line drawing). The MDX body is the case study shown at `/en/projects/<slug>` and `/pt/projetos/<slug>`; the translation goes in `content/projects/pt/`.
- **Profile**: edit `content/profile.yaml` for your name, contact links, hero, About copy and page intros.
- **Travel**: add every place once in `content/travel/places.yaml` (name, country code and coordinates), then each trip in `content/travel/trips.yaml` (dates, or only the month, and place ids; optional title and note in both languages).
- **Photos and screenshots**: put them next to the content (`content/blog/images/<slug>/`, referenced as `./images/<slug>/photo.jpg`) or in `public/` (referenced as `/images/…`), then use them in a `gallery` slide, a Markdown image or `<Figure>`.

The full frontmatter schema, Mermaid and image examples, and site configuration are covered in [docs/content-guide.md](docs/content-guide.md).

## Deployment

The site is built for Vercel, with the domain's DNS on Cloudflare. Vercel runs everything the site uses (Cache Components, `proxy.ts`, the OpenGraph routes, the redirects and rewrites) without an adapter.

1. **Import the repository** in Vercel. The framework is detected as Next.js; the build command is the `build` script, which also copies the MapLibre worker and builds the Velite content. Node.js 22 comes from `engines`.
2. **Set `NEXT_PUBLIC_SITE_URL`** for the Production environment to the final origin (`https://example.com`, no trailing slash). It is read at build time, so redeploy after changing it.
   For the contact form, also set `RESEND_API_KEY` (and optionally `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`), plus `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (build time) and `TURNSTILE_SECRET_KEY`; see `.env.example`.
3. **Add the domain** in the project's Domains settings (the apex and `www`, one redirecting to the other).
4. **In Cloudflare DNS**, create the records Vercel shows for that domain, with the proxy **off** (grey cloud, "DNS only"). Vercel issues the TLS certificate and serves from its own CDN; proxying through Cloudflare as well would put a second cache in front of it.

Every push to `main` deploys to production, and every other branch or pull request gets a preview URL.

**Analytics and Speed Insights.** The root layout renders `<Analytics />` from `@vercel/analytics` (page views, referrers, countries) and `<SpeedInsights />` from `@vercel/speed-insights` (Core Web Vitals: LCP, INP, CLS), both from real visits and without cookies. Turn each on in its tab of the Vercel project; the data appears after a few visits to the deployment.

## Documentation

- [docs/architecture.md](docs/architecture.md): how Velite fits Cache Components, the CSP, the navigation highlight, the Mermaid pipeline, profile and interface strings, the language routes, and the color tokens.
- [docs/content-guide.md](docs/content-guide.md): frontmatter reference, diagrams, images, `content/profile.yaml` and the dictionaries.

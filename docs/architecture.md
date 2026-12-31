# Architecture

This document covers the parts of the implementation that are not obvious from reading a single file (Velite and Cache Components, the CSP, the nav highlight, the Mermaid pipeline, profile and interface strings, color tokens). For authoring content, see [content-guide.md](content-guide.md). For setup and commands, see the [README](../README.md).

## Velite and Cache Components

### Build-time content

Content is compiled by [Velite](https://velite.js.org) before Next.js runs. Its configuration is in [`velite.config.ts`](../velite.config.ts).

- **Collections**: `posts` (`content/blog/**/*.mdx`), `projects` (`content/projects/**/*.mdx`), plus the YAML collections `profile`, `places` and `trips`. Each has a Zod schema built with Velite's `s` helpers.
- **Languages**: a post or project in a `pt/` folder is the Portuguese translation of the English file with the same slug. The schema reads the folder through `s.path()` and stores it as `locale`. Slugs are plain validated strings rather than `s.slug()`, whose uniqueness check is global; the `prepare` hook checks one slug per language and that every translation has an English original, along with the place ids of the travel data.
- **Compilation**: each MDX body is compiled to a function-body string by `s.mdx()`. `src/components/MDXContent.tsx` evaluates it at render time.
- **Output**: typed JSON and `.d.ts` files go to `.velite/`. `tsconfig.json` aliases that folder as `@content`.
- **Assets**: Velite's own `copyLinkedFiles` is turned off for MDX; the local remark plugin `remarkImages` ([`src/lib/remark-images.ts`](../src/lib/remark-images.ts)) replaces it. It copies files linked with a relative path to `public/static/` with a content hash in the name (through Velite's `processAsset`, in [`src/lib/velite-assets.ts`](../src/lib/velite-assets.ts)), and gives every image, relative or in `public/`, its `width`, `height` and a blurred placeholder (`getImageMetadata`, sharp). `MdxImg` and `Figure` then render `next/image` with real dimensions. Gallery images use `s.image({ absoluteRoot: "public" })` for the same result. The RSS `html` (`s.markdown()`) keeps Velite's default copying.

Both npm scripts run Velite first, so `.velite/` always exists before Next.js starts:

```json
"dev": "velite build && next dev",
"build": "velite build && next build"
```

During development, [`next.config.ts`](../next.config.ts) exports an async config function. On `PHASE_DEVELOPMENT_SERVER` it starts `build({ watch: true })` once, guarded by `process.env.VELITE_STARTED`, so edits under `content/` regenerate `.velite/` while `next dev` is running. Production builds never depend on this watcher.

### Accessors

Components import only types from `@content`, never the data. They read the data through small accessors that apply sorting and filtering in one place:

| Module | Exports |
| --- | --- |
| `src/lib/posts.ts` | `getPosts(locale)` (newest first; drafts only in dev), `getPublishedPosts(locale)`, `getPost(slug, locale)`, `getAdjacentPosts(slug, list)`, `getRelatedPosts(post, list)`, `tocEntries(post)`, `toListItem(post, locale)` |
| `src/lib/projects.ts` | `getProjects(locale)` (sorted by `order`), `getProject(slug, locale)`, `GallerySlide` |
| `src/lib/localized.ts` | `inLocale(list, locale)`: one entry per slug, the translation when there is one and the English file otherwise; `fallbackLang(entry, locale)` |

Because the English file is the fallback, every slug exists in both languages: `generateStaticParams`, the sitemap and the OG cards list `getPosts(defaultLocale)`. A page that falls back marks its `<article>` with `lang="en"` and says so in its meta line (`FallbackNote`); its JSON-LD `inLanguage` is the post's own language.

### Static generation under `cacheComponents`

`next.config.ts` enables `cacheComponents: true`, which changes how dynamic routes are built:

- **No `dynamicParams`.** The `dynamicParams` segment option is not available. Every known slug is listed with `generateStaticParams`, and an unknown slug resolves to a 404 through `notFound()`:

  ```tsx
  export function generateStaticParams() {
    return getPosts(defaultLocale).map((post) => ({ slug: post.slug }));
  }
  ```

- **`params` is awaited inside `<Suspense>`.** `params` is a promise. The page component passes it unresolved to a child that awaits it inside a `<Suspense>` boundary. This keeps a static shell for the route, and the boundary's fallback (`ArticleFallback`) is what renders for slugs outside the prerendered set. See [`src/app/[lang]/blog/[slug]/page.tsx`](../src/app/[lang]/blog/[slug]/page.tsx).
- **No request-time data.** Prerendered components avoid `new Date()` without arguments. The RSS feed uses the newest post's date as `lastBuildDate`, and the sitemap sets `lastModified` only from real content dates (`updated ?? date`). The footer year is a build-time constant (`env.BUILD_YEAR` in `next.config.ts`).
- **Unknown slugs return 200 + `noindex`.** The static shell is streamed before `params` resolve, so when `notFound()` runs the status is already `200`. Next renders the 404 UI in the stream and injects `<meta name="robots" content="noindex">` (documented Cache Components behaviour). Top-level unknown paths still return a real `404`. The smoke test checks both.
- **Prerendered metadata routes.** `sitemap.ts`, `robots.ts`, `feed.xml/route.ts` and the `opengraph-image.tsx` files read no request data, so they are prerendered at build time. The per-post and per-project OpenGraph images have their own `generateStaticParams`.
- **OpenGraph cards and uncached IO.** `src/lib/og.tsx` sets the cards in Inter 400 and 600. The TTFs live in `src/assets/fonts/` with their OFL license, because Satori cannot read woff2.
  - With Cache Components, a `GET` handler that performs async file IO stops being prerendered. That covers reading the TTFs, and also the WASM and fonts `next/og` loads on its first render in each build worker.
  - Before the fix, whichever card a worker rendered first failed with "used IO that was not cached" and fell back to `ƒ`. That happened to be `/blog/[slug]/opengraph-image`, which is why it alone was dynamic.
  - `ogImage()` therefore renders the PNG inside a `'use cache'` helper with `cacheLife("max")` and returns the cached bytes in a `Response`. Every card is prerendered; the build lists them with a 30-day revalidate and a 1-year expiry.

## Content-Security-Policy

`next.config.ts` sends one CSP on every route (`/:path*`). It has to work with static pages, which rules out nonces: a per-request nonce forces dynamic rendering, and Partial Prerendering cannot use one. So the policy follows Next's "without nonces" pattern:

| Directive | Value | Why |
| --- | --- | --- |
| `script-src` | `'self' 'unsafe-inline' https://challenges.cloudflare.com` (+ `'unsafe-eval'` in dev) | Next's inline bootstrap scripts; Cloudflare Turnstile's script on the contact form. React only needs `eval` for dev error stacks. |
| `frame-src` | `https://challenges.cloudflare.com` | Turnstile renders its check in an iframe. Nothing else on the site is framed. |
| `script-src-attr` | `'none'` | Inline event-handler attributes (`onclick="…"`) never run, even with `'unsafe-inline'` above. React attaches listeners in JS, so nothing on the site uses them. |
| `style-src` | `'self' 'unsafe-inline'` | Emotion (MUI icons) injects `<style>`; Mermaid's SVG carries inline styles. |
| `img-src` | `'self' data: blob:` | Local images and data URIs. |
| `font-src` | `'self'` | `next/font` self-hosts the fonts. |
| `connect-src` | `'self' https://tiles.openfreemap.org` (+ `ws:` in dev) | The travel map fetches its TileJSON, vector tiles and label glyphs from OpenFreeMap (see below); HMR uses a websocket. |
| `worker-src` | `'self'` | MapLibre's worker, served from `public/maplibre/`. |
| `object-src`, `frame-ancestors` | `'none'` | No plugins; the site cannot be framed (with `X-Frame-Options: DENY`). |
| `base-uri`, `form-action`, `default-src` | `'self'` | Everything else stays on this origin. |
| `report-uri`, `report-to` | `/api/csp-report`, `csp` | Violations are POSTed to our own route (the `Reporting-Endpoints` header names `csp`). |

**Violation reports.** `src/app/api/csp-report/route.ts` (dynamic, `POST` only) accepts both formats: `application/csp-report` from `report-uri` and `application/reports+json` from the Reporting API. Anyone can call it, so it ignores other content types and bodies over 16 KB. `parseCspReports()` (`src/lib/csp-report.ts`, unit-tested) keeps at most 10 reports, caps every field at 200 characters and keeps only the page's path, never its query. Each violation becomes one `[csp] <directive> blocked <url> on <path>` line in the server log (Vercel's runtime logs). The route always answers `204`. The smoke test POSTs a sample report.

MDX bodies are evaluated with `new Function` on the **server** only (`MDXContent` is a server component), so production needs no `'unsafe-eval'`. The smoke test fails if the header is missing.

## The map

The travel page (`/travel`) shows its places on a map. The code lives in `src/components/map/`.

The map is the site's only third-party runtime dependency: [MapLibre GL](https://maplibre.org/) renders vector tiles from [OpenFreeMap](https://openfreemap.org/) (free, no API key, OpenMapTiles schema over OpenStreetMap data). A hand-drawn SVG could not show city and street names when zoomed in.

- **Loading.** Nothing is fetched until the visitor asks: `PlaceMap` (client) shows the places as a drawing, with a "Show map" button and a note on what it loads, and only then imports `create-map.ts`, and with it MapLibre (its own chunk, about 300 KB gzipped, plus the worker). Other pages never download it, and OpenFreeMap sees no request from visitors who do not open it. The page itself stays prerendered: the drawing, the place list, counts and trips are server-rendered, and the map is an island. Each page passes its own `MapPoint`s (text already in the page's language) and region label.
- **The drawing.** `PlotMap` (server) is passed to `PlaceMap` as its `plot`. `plotPoints()` (`src/lib/plot-map.ts`, pure, tested) projects the points with Web Mercator, places them in a 1200×520 view of Europe, draws a 5° grid and places each label on the first free side (most visited places first; a label with no room is left out). Behind them is only a quiet coastline, with no borders or other places. It is `aria-hidden`, since the page lists every place.
- **The coast** behind the drawing is `src/assets/europe-coast.json`: Natural Earth's 1:50m land polygons (public domain), cut to Europe and simplified by `scripts/make-coast.mjs`. It is only needed again to change the area or the detail.
- **Routes.** `PlotRoute` draws each trip hidden, with the zoom it needs at both sizes worked out on the server (`src/lib/plot-route.ts`). Picking one copies those numbers to registered custom properties on the SVG, so CSS eases the zoom while dots, names and lines keep their size. The line, the stops and the written names share one pace (`src/lib/route-pace.ts`), which the interactive map follows too.
- **First view.** The map opens on Europe, centred (`src/lib/europe.ts`), whichever places are logged. The drawing uses the same bounds, so loading the map does not move the places.
- **Linking.** Place names in the list and in each trip row are `ShowOnMap` buttons. They dispatch a window event (`lib/map-events.ts`, like `command-events.ts`); `PlaceMap` listens, scrolls the frame into view, loads the map if needed and calls `focus(id)`, which flies there (MapLibre skips the animation under reduced motion) and opens the popup. A `focus` before the style has loaded waits for it.
- **Worker.** MapLibre starts its worker from a URL next to its own module, which no longer exists once Turbopack bundles it. `scripts/copy-maplibre-worker.mjs` (run by `npm run dev` and `npm run build`) copies the self-contained worker to `public/maplibre/maplibre-gl-worker.js` (git-ignored, `.js` so it is served as JavaScript), and `createMap()` points `setWorkerUrl()` at it.
- **Style.** `map-style.ts` builds the style rather than using one of OpenFreeMap's: land in `surface`, sea in `canvas`, borders and roads in `line-strong`, labels in ink with a canvas halo, all read from the CSS tokens at runtime. Labels use `name:<locale>`, then the Latin or local name.
- **Points.** `map-points.ts` adds one clustered GeoJSON source and its layers (clusters; a filled dot sized by `count`, or a ring when `count` is 0; names from zoom 12, where the basemap hides its own label for the same city), plus the click handlers, and returns `focus`. The popup shows the name, place, status ("3 trips · since 2019") and an optional last line; its text is set with text nodes, never as HTML.
- **No scroll-jacking.** Cooperative gestures: the wheel scrolls the page unless Ctrl/⌘ is held, and touch needs two fingers. Rotation and tilt are off.

## Navigation highlight

The floating nav pill (`src/components/NavPill.tsx`) sits at the top on desktop, between the name and the tools, and is docked at the bottom on phones as five equal tabs. It shows a highlight behind the active section. The highlight slides between links when the route changes.

### Why not a shared `layoutId`

The first implementation used Motion's shared-layout animation, with a `layoutId` on a highlight rendered inside each active link. Shared layout measures elements in page coordinates. When the user navigated from the middle of a long page, Next.js reset the scroll position during the transition. The measured start position then included that scroll delta, so the highlight jumped vertically before settling.

### The current approach

[`src/components/nav/useNavHighlight.ts`](../src/components/nav/useNavHighlight.ts) keeps one persistent highlight `<span>` per pill and moves it with `animate()`:

```ts
const target = { x: link.offsetLeft, width: link.offsetWidth };
animate(highlight, target, jump ? { duration: 0 } : spring); // spring: stiffness 340, damping 36 (critically damped)
```

- **Pill-relative coordinates.** `offsetLeft` and `offsetWidth` are measured relative to the pill's own list, not to the page. Page scroll, and the scroll reset on navigation, cannot affect them, and the highlight only ever moves on the x axis.
- **Instant placements.** The first placement jumps without animating, and so does every re-placement triggered by the `ResizeObserver`, since label widths change at breakpoints and when fonts load. Users with reduced motion always get the jump.
- **Before hydration.** Server HTML cannot be measured, so `NavPill` also renders a static highlight inside the active link. Once the hook has measured, it sets `data-measured` on the wrapper. A `group-data-measured/list:hidden` variant then hides the static highlight, and the animated one takes over without a flash.
- **Active route.** `activeRoute()` maps sub-routes to their section, so `/blog/[slug]` highlights Blog and `/projects/[slug]` highlights Projects. The exact route gets `aria-current="page"`; a section parent gets `aria-current="true"`.

## Mermaid pipeline

MDX bodies first go through the remark plugin `remarkImages` (see Assets above), then through this rehype chain, configured in `velite.config.ts`:

1. **`rehype-slug`** adds heading ids, using the same slugger as Velite's `s.toc()`.
2. **`rehype-heading-anchors`** ([`src/lib/rehype-heading-anchors.ts`](../src/lib/rehype-heading-anchors.ts)) runs `rehype-autolink-headings` to append a `#` anchor to h2 and h3. Its accessible name comes from the dictionary (`media.headingAnchor`) in the file's language: Velite passes the file path to the MDX compiler, and a file in a `pt/` folder gets the Portuguese label.
3. **`rehype-mermaid-raw`** is a local plugin, in [`src/lib/rehype-mermaid-raw.ts`](../src/lib/rehype-mermaid-raw.ts).
4. **`rehype-pretty-code`** highlights code with Shiki, themes `github-dark-default` and `github-light-default` (both written on each token, see Themes) and `keepBackground: false`.

`rehype-pretty-code` would otherwise tokenize a ` ```mermaid ` fence like any other code block. The local plugin runs before it and rewrites the block:

```html
<!-- before -->
<pre><code class="language-mermaid">graph LR; A --> B</code></pre>

<!-- after -->
<pre data-mermaid="graph LR; A --> B"></pre>
```

The `<pre>` has no `<code>` child left, so the highlighter skips it, and the raw source is kept in an attribute.

At render time, the MDX `pre` override (`src/components/mdx/Pre.tsx`) branches on that attribute:

- **With `data-mermaid`**, it renders `MermaidDiagram`, a client component:
  - Waits until the diagram is within about one viewport of the screen (`IntersectionObserver`, `rootMargin: 100%`), then imports `mermaid` dynamically. It is never in the initial bundle, and readers who stop before the diagram never download it.
  - Initializes with `securityLevel: "strict"` and `theme: "base"`. Its `themeVariables` are set from the site palette: surface background, canvas nodes, `#00529B` borders, `#438FF5` edges and monospace labels.
  - Renders the SVG through `mermaid.render()` with an id from `useId()`.
  - Shows the raw source in a plain `<pre>` while loading or if the diagram fails to parse.
  - Wraps the finished diagram in `Zoomable`, so it opens in the lightbox.
- **Without `data-mermaid`**, it renders `CodeBlock`, the Shiki output with a copy button.

## Profile and interface strings

Copy is kept out of components in two places, chosen by who edits it:

- **`content/profile.yaml`** holds personal details and page copy. It is a single-document Velite collection (`single: true`), validated by `src/lib/profile-schema.ts`.
  - Text fields are `{ en, pt }` pairs, built by an `l10n()` helper that requires every locale in `src/i18n/locales.ts`.
  - `getProfile(locale)` (`src/lib/profile.ts`) resolves the pairs with `localize()`, a recursive walk typed by a `Localized<T>` mapped type, and caches one profile per locale.
- **`src/i18n/dictionaries/*.ts`** hold interface strings. `en.ts` defines the shape (`Dictionary = typeof en`), and `pt.ts` is annotated with it, so `tsc` rejects missing and extra keys. Placeholders use `{name}` and are filled with `format()`.

Both are read on the server. Client components never import them:

- `DictionaryProvider` (root layout) passes the active dictionary through React context. `useDictionary()` and `useLocale()` read it.
- Values from the profile reach client components as props (for example the clock's `timeZone`).

So the client bundle carries neither the profile nor a second dictionary. The exceptions are `global-error.tsx`, which replaces the root layout and its provider, and `global-not-found.tsx`, which renders outside every layout. They import the dictionaries directly.

## Language routes

Every URL carries its language: `/en/...` or `/pt/...`. Some first segments are translated: `/pt/sobre`, `/pt/projetos` (and `/pt/projetos/<slug>`); post and project slugs are the same in both languages.

### Translated segments

`localizedSegments` in `src/i18n/locales.ts` maps a route folder under `app/[lang]/` (`about`, `projects`, `travel`) to the segment each language shows. Code and content keep writing the folder's path (`/about`, a `/projects/<slug>` permalink):

- `localizePath()` translates the first segment on the way out (`/about` → `/pt/sobre`), so links, canonical and `hreflang` URLs, the sitemap, the feed and the switcher all get the translated address with no other change.
- `splitLocale()` translates it back (`/pt/sobre` → `/about`), so the nav highlight and `swapLocale()` keep working on folder names.
- `next.config.ts` builds, from the same map, a `beforeFiles` rewrite from the translated URL to the folder's prerendered route, and a `308` from the folder's own URL to the translated one, so each page has one address per language. Image routes (`opengraph-image`) are left on the folder's URL, where Next links them.

### Routing

- `src/app/[lang]/layout.tsx` is the root layout. Its `generateStaticParams` returns both locales, so every page is prerendered twice. A first segment that is not a language never reaches it: the proxy prefixes one (`/fr` → `/en/fr`, a `404`).
- Server Components read the language with `getLocale()` / `getI18n()` (`src/i18n/server.ts`). These call `lang()` from `next/root-params`, so the locale never has to be passed down as a prop.
- Root params are not available in route handlers. `feed.xml/route.ts` and the `opengraph-image` files read `params.lang` instead, and each declares its own `generateStaticParams`. Without it, the home OG card was rendered on demand (`ƒ`).
- Nothing that depends on the language has a default: `getDictionary`, `getProfile`, `formatDate`, `getCommands`, the JSON-LD builders and `ogImage` all take the locale explicitly, so a forgotten call site fails `tsc`.

### Choosing the language

`src/proxy.ts` (Next 16's middleware) handles every path without a language prefix, except `_next` and paths with a file extension. It answers with a `307` to the same path in the visitor's language, picked by `pickLocale()` (`src/i18n/negotiate.ts`):

1. The `lang` cookie, set for a year when a language is chosen by hand (the switcher or ⌘K).
2. Otherwise `Accept-Language`, ranked by q-value. Any regional variant counts, so `pt-BR` → `pt`.
3. Otherwise English.

The redirect sends `Vary: Accept-Language, Cookie`. The pre-i18n `/feed.xml` is a file path the proxy skips, so `next.config.ts` redirects it permanently to `/en/feed.xml`.

URLs that match no route at all get `app/global-not-found.tsx` (`experimental.globalNotFound`), a bilingual page with its own `<html>` that links to both home pages.

### Links

Components and content write bare site paths (`/blog`, Velite `permalink`s). `LocaleLink` (`src/i18n/LocaleLink.tsx`) adds the active locale on render, and `TextLink`, the nav pill, the post lists, the pager and MDX anchors are built on it. The ⌘K palette applies the same `localizeHref()` before `router.push`.

The switcher (`nav/LanguageSwitcher.tsx`) swaps the prefix of the current path (`swapLocale()`) and remembers the choice in the cookie. Switching changes the root layout's params, so the browser loads the other language's document in full.

### SEO

- `alternates(locale, path)` gives each page its canonical URL, one `hreflang` per language, `x-default` → English, and the feed of its language. Next replaces `alternates` as a whole rather than merging it, so the helper always returns all three.
- The sitemap lists every page once per language, each with the same `alternates.languages` map (`languageAlternates()` in `src/config/site.ts`).
- There is one feed per language (`/en/feed.xml`, `/pt/feed.xml`), with item links in that language and `<language>` set to `en-US` / `pt-PT`.
- OpenGraph cards are prerendered per language. Their `alt` is a static export, so it cannot follow the route and stays in English.
- The web manifest is the one file with no language; it uses the default one.

## Search

`lib/commands.ts` builds the ⌘K list on the server and `/[lang]/commands.json` serves it, prerendered per language. Besides names, taglines and tags, each entry carries the text of its page cut by section (`lib/search-sections.ts`): posts and projects at their h2 and h3, from the plain `html` field without code blocks, About and Travel from the profile and the places. The browser fetches the file once, on hover or focus of a search button or when the search opens.

- **Matching** (`lib/search-match.ts`, `lib/command-filter.ts`): case and accents are ignored, every word of the query has to be found, and one or two letters only count at the start of a word. The order is name, tagline, tags, then text; groups follow their best result. A match in the text shows its section and the words around it.
- **Opening a section** (`lib/scroll-to-section.ts`): Next looks for the `#hash` as soon as it navigates, when the text may still be streaming in, so the search waits for the section and then scrolls to it.
- **Two windows, one list**: `CommandPalette` opens one or the other by width. On phones, `command/mobile/MobileSearch`, a native `<dialog>` near the top of the screen, which ships with the page so the keyboard opens with it. From `md` up, `command/CommandMenu`, built with [coss ui](https://coss.com/ui) components (`components/coss`, on Base UI) and downloaded on hover, focus or the first opening, so it stays out of every page's first load. The coss colour names and radii are scoped to the `.coss` class (`styles/coss.css`), so they never reach the rest of the site; the colours there are the top bar's, mapped to the site's tokens. Both windows use them, and share their rows (`command/RowContent`) and empty state.

## Color tokens

All colors are defined once, in [`src/app/globals.css`](../src/app/globals.css). The dark theme is the `@theme static` block; the light theme overrides the same variables:

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--color-canvas` | `#0d0f13` | `#f7f8fa` | Page background |
| `--color-surface` | `#171b22` | `#eaedf1` | Fills: frames, code blocks, pills |
| `--color-line` | `#2b313b` | `#d5dae1` | 1px rules, dividers and frame borders |
| `--color-line-strong` | `#3d4552` | `#b7bfca` | Borders over content: map controls, scrollbars |
| `--color-ink-primary` | `#f1f3f6` | `#0d0f13` | Primary text |
| `--color-ink-secondary` | `#a4adba` | `#4a5361` | Body copy, metadata |
| `--color-accent-primary` | `#00529b` | `#00529b` | Non-text accents: selection, highlighted lines |
| `--color-accent-interactive` | `#438ff5` | `#1d66cc` | Links, hover, focus, diagram highlights |

- **Utilities.** Each `--color-*` token generates its Tailwind utilities, such as `bg-canvas`, `border-line`, `divide-line`, `text-ink-secondary` and `text-accent-interactive`. Opacity modifiers like `bg-surface/80` work as usual. Rules and borders use `line`, never `surface`: `surface` on `canvas` is too close to see as a 1px line.
- **Why `static`.** `@theme static` emits every token as a CSS variable on `:root`, even when no utility uses it. Inline SVG diagrams and plain CSS can therefore reference `var(--color-surface)` directly.
- **Global states.** The same tokens drive the global styles in `globals.css`:
  - `::selection`.
  - The single `:focus-visible` outline: 2px `accent-interactive` with a 3px offset.
  - Thin scrollbars, styled both through `::-webkit-scrollbar` and through `scrollbar-color`.
- **Fonts.** `--font-sans` (Inter) and `--font-mono` (JetBrains Mono) are set on `<html>` by `next/font/google` in `src/app/[lang]/layout.tsx`.
- **Split stylesheets.** `globals.css` imports two partials:
  - `src/styles/prose.css` defines the `prose-editorial` utility for articles. It sets no font sizes or margins for elements: Tailwind orders utilities by the properties they set, and those would move it before `prose`, whose colours would then win (unreadable text on the light theme). Sizes are classes on `ArticleBody`.
  - `src/styles/code.css` styles Shiki blocks and the diagram flow lines.
- **Themes.** The visitor picks System, Light or Dark with the button in the top bar, the mobile menu (the last button of the bottom dock) or ⌘K. [`src/lib/theme.ts`](../src/lib/theme.ts) stores the choice in `localStorage` (`theme`; System removes it) and sets the resolved theme as `data-theme` on `<html>`:
  - An inline script in `<head>` (`ThemeScript`, also in `global-not-found`) applies it before the first paint, so there is no flash. `<html>` has `suppressHydrationWarning` because of it. The CSP already allows inline scripts.
  - React must not render that script on the client. The language is the root layout (`[lang]`), so a client-side language switch would re-render `<html>`, drop `data-theme` and log a warning: the language links are plain anchors (a full page load) instead. `next/script` with `beforeInteractive` is not a substitute: inline content is queued and runs after the first paint. `global-error`, rendered only on the client, applies the theme with `ThemeSync` (a layout effect).
  - `:root[data-theme="light"]` swaps the tokens. Without JavaScript there is no `data-theme`, and a `prefers-color-scheme` media query follows the system.
  - With System, a change in the OS setting (or a choice made in another tab) applies at once.
  - Pages stay prerendered: nothing about the theme is read on the server.
  - Code that needs real colours follows `useResolvedTheme()`: Mermaid is configured from the tokens and drawn again, and a map already on screen is rebuilt with the new palette. Shiki writes both `github-dark-default` and `github-light-default` on every token (`--shiki-dark`, `--shiki-light`), and `code.css` picks one.
  - OpenGraph cards, the icon and the manifest stay dark; the browser `theme-color` follows the system.
- **Neutral greys.** Canvas, surface, lines and ink are near-neutral greys with a faint cool cast, so blue reads as an accent rather than as the background.
- **Liquid glass.** What floats over the page (the name, the pill and the tools of the top bar, the dock, the phone's menu, back to top) is a `.glass` (`src/styles/glass.css`): the page behind it blurred, a tint of `--color-surface` and light on the rim. `ui/GlassLens`, inside it, bends the page at the edges with an SVG displacement filter of the element's exact size (`src/lib/glass-map.ts`), used in its `backdrop-filter`. Only Chromium can do that; other browsers keep the frosted glass. It is solid with `prefers-reduced-transparency` or `prefers-contrast`.
- **Film grain (experimental).** `siteConfig.experiments.grain` (`src/config/site.ts`) sets `data-grain` on `<html>`. `globals.css` then draws a tiled SVG noise (a `data:` URL, allowed by `img-src`) as a fixed `background-image` on `<html>`, at about 9% opacity (dark noise at 8% on the light theme), baked into the SVG's alpha. The canvas colour also lives on `<html>` and `<body>` has none: the root background paints the whole window, so the gutter that `scrollbar-gutter: stable` reserves matches the page. Set the flag to `false` to remove it. The page's fades under the top bar and the mobile dock (`.page-fade`) are drawn with the same noise, so they leave no smooth strip.
- **Using blue.** `accent-primary` is too dark for text on the canvas, so it is used only for fills and borders. `accent-interactive` marks interactive elements. Neither is used for large backgrounds.

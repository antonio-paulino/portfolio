/**
 * Internal links in content, checked at build time (`prepare` in velite.config.ts), so a
 * typo in `/blog/<slug>` fails the build instead of shipping a broken link. Pure: no
 * Velite, no file system (the caller passes what exists).
 */

/** Markdown `[text](/path)` and JSX/HTML `href="/path"` (or `href={"/path"}`). */
const linkPattern = /\]\((\/[^)\s]*)(?:\s+"[^"]*")?\)|href=\{?["'](\/[^"']*)["']\}?/g;

/** Every root-relative link in an MDX source, without its `#hash` or `?query`, deduplicated. */
export function internalLinks(source: string): string[] {
  const found = new Set<string>();
  for (const match of source.matchAll(linkPattern)) {
    const href = match[1] ?? match[2] ?? "";
    // `//host` is protocol-relative: an external link, not a site path.
    if (href.startsWith("//")) continue;
    found.add(href.replace(/[?#].*$/, "") || "/");
  }
  return [...found];
}

export type KnownTargets = {
  /** Site paths without a language prefix: "/", "/about", "/blog/my-post"… */
  routes: ReadonlySet<string>;
  /** Whether a file exists in public/ ("/papers/x.pdf"). */
  publicFile: (path: string) => boolean;
};

/**
 * Whether a link points at something that exists. Content writes folder paths with no
 * language prefix (LocaleLink adds it), so `/en/...` and `/pt/...` are reported too.
 */
export function brokenLink(href: string, known: KnownTargets): string | null {
  if (/^\/(en|pt)(\/|$)/.test(href)) return `"${href}" has a language prefix; write the bare path`;
  const path = href.length > 1 ? href.replace(/\/$/, "") : href;
  if (known.routes.has(path)) return null;
  if (/\.[a-z0-9]+$/i.test(path)) return known.publicFile(path) ? null : `"${href}" is not in public/`;
  return known.routes.has(path) ? null : `"${href}" matches no page`;
}

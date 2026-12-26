/**
 * Tiny inline-markdown parser for frontmatter summaries (run by Velite at build time).
 * Supports `code`, **strong** and *em* / _em_ — no nesting, no links, no HTML.
 * The output is plain data, so it renders safely without `dangerouslySetInnerHTML`.
 */
export type InlineToken =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "strong"; value: string }
  | { type: "em"; value: string };

const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|(?<![\w])_([^_\s][^_]*)_(?![\w])/g;

export function parseInline(source: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let last = 0;
  for (const match of source.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ type: "text", value: source.slice(last, index) });
    const [, code, strong, em, underscored] = match;
    if (code !== undefined) tokens.push({ type: "code", value: code });
    else if (strong !== undefined) tokens.push({ type: "strong", value: strong });
    else tokens.push({ type: "em", value: em ?? underscored ?? "" });
    last = index + match[0].length;
  }
  if (last < source.length) tokens.push({ type: "text", value: source.slice(last) });
  return tokens;
}

/** The same text with the markers removed — for `<meta name="description">` and Open Graph. */
export function toPlainText(tokens: readonly InlineToken[]): string {
  return tokens.map((token) => token.value).join("");
}

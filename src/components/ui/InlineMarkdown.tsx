import type { InlineToken } from "@/lib/inline-markdown";

/** Renders tokens produced by `parseInline` (Velite): inline code, strong and emphasis. */
export function InlineMarkdown({ tokens }: { tokens: readonly InlineToken[] }) {
  return tokens.map((token, i) => {
    switch (token.type) {
      case "code":
        return (
          <code key={i} className="rounded-[4px] bg-surface px-[0.35em] py-[0.1em] font-mono text-[0.85em] text-ink-primary">
            {token.value}
          </code>
        );
      case "strong":
        return (
          <strong key={i} className="font-medium text-ink-primary">
            {token.value}
          </strong>
        );
      case "em":
        return <em key={i}>{token.value}</em>;
      default:
        return token.value;
    }
  });
}

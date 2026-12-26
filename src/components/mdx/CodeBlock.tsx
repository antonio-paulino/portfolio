"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import Check from "@mui/icons-material/Check";
import ContentCopy from "@mui/icons-material/ContentCopy";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { cn } from "@/lib/utils";

type CodeBlockProps = ComponentProps<"pre"> & { "data-language"?: string };

/** Languages not worth labelling. */
const UNLABELLED = new Set(["plaintext", "text", "txt"]);

/**
 * Shiki `<pre>` with its language (`data-language`, set by rehype-pretty-code) in the
 * top-right corner. From md up the copy button takes that spot on hover/focus; on
 * touch screens the button is always shown and the label is hidden.
 * A file name goes in the fence meta (```kotlin title="build.gradle.kts") and is
 * rendered by rehype-pretty-code as a caption strip above the block (code.css).
 */
export function CodeBlock({ className, ...props }: CodeBlockProps) {
  const language = props["data-language"];
  const label = language && !UNLABELLED.has(language) ? language : undefined;
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const { code } = useDictionary();

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function copy() {
    // Shiki fills empty lines with a space; strip trailing whitespace per line.
    const text = (preRef.current?.innerText ?? "")
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .trimEnd();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard unavailable (permissions / insecure context): leave the button as is.
    }
  }

  return (
    <div className="group/code relative">
      <pre ref={preRef} className={className} {...props} />
      {label && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-3.5 right-3 hidden font-mono text-label text-ink-secondary transition-opacity md:block",
            "md:group-hover/code:opacity-0 md:group-focus-within/code:opacity-0",
            copied && "md:opacity-0",
          )}
        >
          {label}
        </span>
      )}
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? code.copied : code.copy}
        title={copied ? code.copied : code.copy}
        className={cn(
          "press absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-md border border-line-strong bg-surface text-ink-secondary transition",
          "hover:text-ink-primary focus-visible:opacity-100 md:opacity-0 md:group-hover/code:opacity-100 md:group-focus-within/code:opacity-100",
          copied && "text-accent-interactive md:opacity-100",
        )}
      >
        {copied ? <Check aria-hidden="true" sx={{ fontSize: 15 }} /> : <ContentCopy aria-hidden="true" sx={{ fontSize: 14 }} />}
      </button>
      <span role="status" className="sr-only">
        {copied ? code.copiedStatus : ""}
      </span>
    </div>
  );
}

import type { ReactNode } from "react";
import { frameGridWide, frameInset } from "@/components/ui/frame-styles";
import { InlineMarkdown } from "@/components/ui/InlineMarkdown";
import { displayHeading, leadText } from "@/components/ui/PageHeader";
import { TagList } from "@/components/ui/TagList";
import { TextLink } from "@/components/ui/TextLink";
import type { InlineToken } from "@/lib/inline-markdown";
import { cn } from "@/lib/utils";

type ArticleHeaderProps = {
  back: { href: string; label: string };
  title: string;
  /** Monospace lines on the left of the band: date, reading time. */
  meta: ReactNode;
  summary: readonly InlineToken[];
  tags: readonly string[];
  /** Optional row under the tags: a PDF, the write-up, the source code. */
  actions?: ReactNode;
};

/** Top of a post or a project, two parts of the frame: the back link and the title, then a band with the meta and the summary. */
export function ArticleHeader({ back, title, meta, summary, tags, actions }: ArticleHeaderProps) {
  return (
    <>
      <header className={cn("pt-12 pb-8 md:pt-34 md:pb-14", frameInset)}>
        <TextLink href={back.href} arrow="back">
          {back.label}
        </TextLink>
        <h1 className={cn("mt-6 max-w-248 text-4xl leading-[1.1] md:text-[clamp(2.5rem,5vw,4.25rem)] md:leading-[1.05]", displayHeading)}>
          {title}
        </h1>
      </header>
      <div className={cn("py-8 md:py-9", frameGridWide, frameInset)}>
        <div className="space-y-1 font-mono text-xs text-ink-secondary lg:pt-1.5">{meta}</div>
        <div>
          <p className={cn("max-w-168", leadText)}>
            <InlineMarkdown tokens={summary} />
          </p>
          <TagList tags={tags} className="mt-4" />
          {actions}
        </div>
      </div>
    </>
  );
}

/** Placeholder while params resolve (unknown slugs on request). */
export function ArticleFallback() {
  return (
    <div className={cn("flex flex-col items-start gap-6 pt-12 motion-safe:animate-pulse md:pt-34", frameInset)} aria-hidden="true">
      <div className="h-3 w-24 rounded bg-surface" />
      <div className="h-14 w-4/5 rounded bg-surface" />
      <div className="h-3 w-40 rounded bg-surface" />
    </div>
  );
}

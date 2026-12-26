import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { frameGridWide, frameHeading, frameInset, frameTitleRow } from "./frame-styles";

/**
 * The frame of an inner page: 1200px, hairline rails on both sides from md up, a rule
 * between its parts. It takes back `<main>`'s top padding, so the rails start at the top
 * of the page, and it fills the screen, so they reach the footer on a short page.
 */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="-mt-8 md:-mt-28 md:px-10">
      <div className="mx-auto min-h-svh max-w-300 divide-y divide-line border-line md:border-x">{children}</div>
    </div>
  );
}

type FrameSectionProps = {
  id: string;
  title: string;
  /** A short monospace count beside the heading (`wide` sections). */
  note?: string;
  /** The content spans the frame under the heading, down to the section's bottom rule (cells, full-width rows). */
  wide?: boolean;
  children: ReactNode;
};

/** A section of the frame: the heading on the narrow track and the content on the wide one, or below it (`wide`). */
export function FrameSection({ id, title, note, wide = false, children }: FrameSectionProps) {
  const heading = (
    <h2 id={`${id}-title`} className={frameHeading}>
      {title}
    </h2>
  );
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(frameInset, wide ? "pt-12 md:pt-18" : [frameGridWide, "py-12 md:py-18"])}
    >
      {wide ? (
        <div className={frameTitleRow}>
          {heading}
          {note && <p className="font-mono text-xs text-ink-secondary">{note}</p>}
        </div>
      ) : (
        heading
      )}
      {children}
    </section>
  );
}

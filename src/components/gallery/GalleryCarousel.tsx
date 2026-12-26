"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GalleryControls } from "@/components/gallery/GalleryControls";
import { ExpandButton } from "@/components/ui/ExpandButton";
import { drawingPanel, frameInset } from "@/components/ui/frame-styles";
import { Lightbox } from "@/components/ui/Lightbox";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";
import { cn } from "@/lib/utils";

export type CarouselSlide = {
  key: string;
  alt: string;
  caption?: string;
  node: ReactNode;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Switching logic for `ProjectGallery`: one visible slide, a short crossfade, arrow-key support. */
export function GalleryCarousel({ label, slides }: { label: string; slides: readonly CarouselSlide[] }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const { gallery, media } = useDictionary();
  const count = slides.length;
  const slide = slides[index];

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    // Lightbox events bubble through the React tree (portal); don't switch slides behind it.
    if (count < 2 || expanded) return;
    if (event.key === "ArrowRight") setIndex((index + 1) % count);
    if (event.key === "ArrowLeft") setIndex((index - 1 + count) % count);
  }

  if (!slide) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn("group/zoom relative pt-14 pb-8", frameInset, drawingPanel)}
    >
      <div className="relative">
        <ExpandButton className="-top-11 right-0 md:-top-10 md:-right-8" label={format(media.expand, { label: slide.alt })} onClick={() => setExpanded(true)} />
        {/* initial={false}: the first slide paints with the server HTML, no fade-in on load. */}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={slide.key}
            role="group"
            aria-roledescription="slide"
            aria-label={format(gallery.slide, { index: index + 1, count, alt: slide.alt })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {slide.node}
          </motion.div>
        </AnimatePresence>
      </div>

      <Lightbox open={expanded} onClose={() => setExpanded(false)} label={slide.alt} caption={slide.caption ?? slide.alt}>
        {slide.node}
      </Lightbox>

      <GalleryControls count={count} index={index} onSelect={setIndex} />

      <div className="mt-6 flex items-baseline justify-between gap-4 font-mono text-xs text-ink-secondary">
        <p aria-live="polite">{slide.caption ?? slide.alt}</p>
        {count > 1 && (
          <p aria-hidden="true" className="shrink-0 tabular-nums">
            {pad(index + 1)} / {pad(count)}
          </p>
        )}
      </div>
    </section>
  );
}

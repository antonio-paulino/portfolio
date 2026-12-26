"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FadeInProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "section";
};

type Reveal = { element: HTMLElement; show: (stagger: number) => void };

/** Elements that entered the viewport since the last frame. */
let pending: Reveal[] = [];

/**
 * Observers report in no particular order, so the batch is flushed on the next frame in
 * document order: 0 for the first, then 1, 2… (capped at 4: 160ms).
 */
function reveal(item: Reveal) {
  if (pending.push(item) > 1) return;
  requestAnimationFrame(() => {
    const batch = pending.sort((a, b) =>
      a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    pending = [];
    batch.forEach(({ show }, index) => show(Math.min(index, 4)));
  });
}

/**
 * Subtle entrance when the element scrolls into view (once). The motion is CSS
 * (`.fade-in`, styles/motion.css); this only sets `data-shown` once the element is
 * within 40px of the viewport, then stops observing. Elements revealed in the same
 * frame get `data-stagger`, so a list that enters together eases in one after another,
 * while one reached by scrolling starts at once.
 */
export function FadeIn({ children, className, as: Component = "div" }: FadeInProps) {
  const ref = useRef<HTMLElement>(null);
  const [stagger, setStagger] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        reveal({ element, show: setStagger });
        observer.disconnect();
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      ref={ref as never}
      className={cn("fade-in", className)}
      data-shown={stagger === null ? undefined : ""}
      data-stagger={stagger || undefined}
    >
      {children}
    </Component>
  );
}

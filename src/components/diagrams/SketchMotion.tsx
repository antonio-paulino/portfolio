"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Slower on touch screens, where it plays while the page is still moving under the finger. */
const TOUCH_RATE = 0.6;

/**
 * Plays the drawing inside it (`data-play`, styles/motion.css): with a mouse or the keyboard,
 * each time the row or cell it sits in (the nearest `group`) is hovered or focused; on touch
 * screens, once, when it scrolls into view. A tap plays it again where the cell is not a link.
 * A drawing that has started always finishes, so leaving halfway never makes it jump.
 *
 * With `intro` it also draws itself as the page opens, from the first paint (`data-intro`, in
 * CSS, before any script). On touch screens it is held at its first frame until it is in view.
 */
export function SketchMotion({ intro = false, children }: { intro?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const cell = element.closest<HTMLElement>(".group") ?? element;
    const listeners = new AbortController();
    const { signal } = listeners;
    const touch = window.matchMedia("(hover: none)").matches;

    async function play() {
      if (!element || "play" in element.dataset) return;
      element.dataset.play = "";
      delete element.dataset.wait;
      // Same animations under both names: an intro under way (or held) simply goes on.
      delete element.dataset.intro;
      // Empty with reduced motion: the drawing simply stays as it is.
      const animations = element.getAnimations({ subtree: true });
      if (touch) animations.forEach((animation) => animation.updatePlaybackRate(TOUCH_RATE));
      await Promise.allSettled(animations.map((animation) => animation.finished));
      delete element.dataset.play;
    }

    cell.addEventListener("pointerenter", (event) => event.pointerType === "mouse" && void play(), { signal });
    cell.addEventListener(
      "focusin",
      (event) => event.target instanceof Element && event.target.matches(":focus-visible") && void play(),
      { signal },
    );

    cell.addEventListener(
      "click",
      (event) => event.target instanceof Element && !event.target.closest("a") && void play(),
      { signal },
    );

    let observer: IntersectionObserver | undefined;
    if (!seen.current && touch) {
      // The blue parts wait, hidden, so the drawing is not seen whole before it draws itself.
      if (!("intro" in element.dataset)) element.dataset.wait = "";
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          seen.current = true;
          observer?.disconnect();
          void play();
        },
        // Not at the very bottom of the screen: a little higher, where the reader is looking.
        { threshold: 0.6, rootMargin: "0px 0px -20% 0px" },
      );
      observer.observe(element);
    } else if ("intro" in element.dataset) {
      void play();
    }

    return () => {
      listeners.abort();
      observer?.disconnect();
      delete element.dataset.wait;
    };
  }, []);

  return (
    <div ref={ref} className="sketch w-full" data-intro={intro ? "" : undefined}>
      {children}
    </div>
  );
}

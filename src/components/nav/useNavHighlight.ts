"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { glideSpring as spring } from "@/lib/motion";

/**
 * One persistent highlight element per pill, moved to the active link with `x` / `width`.
 *
 * Positions come from `offsetLeft` / `offsetWidth`, which are relative to the pill's
 * list — not to the page — so neither page scroll nor the scroll reset that happens on
 * navigation can leak into the animation (the bug with a shared `layoutId`).
 * Until the first measurement, a static highlight inside the active link is shown
 * instead (server HTML / pre-hydration); `data-measured` on the list swaps them.
 */
export function useNavHighlight(active: string | null) {
  const listRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const links = useRef(new Map<string, HTMLElement>());
  const placed = useRef(false);
  const reduceMotion = useReducedMotion();

  const registerLink = useCallback(
    (href: string) => (element: HTMLElement | null) => {
      if (element) links.current.set(href, element);
      else links.current.delete(href);
    },
    [],
  );

  useLayoutEffect(() => {
    const list = listRef.current;
    const highlight = highlightRef.current;
    if (!list || !highlight) return;

    function place(instant: boolean) {
      const link = active ? links.current.get(active) : undefined;
      if (!list || !highlight) return;
      if (!link) {
        delete list.dataset.measured;
        placed.current = false;
        return;
      }
      const target = { x: link.offsetLeft, width: link.offsetWidth };
      const jump = instant || !placed.current || reduceMotion;
      animate(highlight, target, jump ? { duration: 0 } : spring);
      placed.current = true;
      list.dataset.measured = "";
    }

    place(false);
    // Label widths change at breakpoints and when fonts load: re-place without animating.
    const observer = new ResizeObserver(() => place(true));
    observer.observe(list);
    return () => observer.disconnect();
  }, [active, reduceMotion]);

  return { listRef, highlightRef, registerLink };
}

"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";
import { glideSpring } from "@/lib/motion";

/** Middle of a first line, from the link's top (`top-2.5` on the static dash). */
const FIRST_LINE = 10;

/**
 * The blue dash of `SectionIndex`: one element that glides to the active entry, with
 * the nav highlight's spring. Positions are the link's `offsetTop`
 * inside the list's (relative) wrapper, so page scroll never leaks in. The first placement,
 * re-placements on resize and reduced motion jump. Until it is measured, each entry's
 * own dash shows the active state (`data-measured` on the list swaps them).
 */
export function useIndexIndicator(active: string) {
  const listRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLSpanElement>(null);
  const links = useRef(new Map<string, HTMLElement>());
  const placed = useRef(false);
  const reduceMotion = useReducedMotion();

  const registerLink = useCallback(
    (id: string) => (element: HTMLElement | null) => {
      if (element) links.current.set(id, element);
      else links.current.delete(id);
    },
    [],
  );

  useLayoutEffect(() => {
    const list = listRef.current;
    const dash = dashRef.current;
    if (!list || !dash) return;

    function place(instant: boolean) {
      const link = links.current.get(active);
      if (!list || !dash || !link) return;
      // Beside the entry's first line (titles can wrap).
      const target = { y: link.offsetTop + FIRST_LINE };
      animate(dash, target, instant || !placed.current || reduceMotion ? { duration: 0 } : glideSpring);
      placed.current = true;
      list.dataset.measured = "";
    }

    place(false);
    const observer = new ResizeObserver(() => place(true));
    observer.observe(list);
    return () => observer.disconnect();
  }, [active, reduceMotion]);

  return { listRef, dashRef, registerLink };
}

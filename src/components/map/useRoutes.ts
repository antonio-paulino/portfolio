"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { SHOW_ROUTE, type ShowRouteEvent } from "@/lib/map-events";
import { drawOnPlot } from "./map-route";
import type { MapRoute } from "./RoutePicker";

/** `run` changes with every pick, so the same route can be drawn again. */
type Picked = { id: string | null; run: number; auto: boolean };

/** Long enough to take in the whole map before it moves. */
const AUTO_DELAY_MS = 900;

/** Once per visit: coming back to the page doesn't play it again. */
let introduced = false;

/**
 * The route picked under the map or beside a trip, drawn on the plotted map. The newest one
 * draws itself, once, when the map is in view and nothing has been picked (`waiting`), to show
 * what the strip does; never with reduced motion.
 */
export function useRoutes(frame: RefObject<HTMLElement | null>, routes: readonly MapRoute[] | undefined, waiting: boolean) {
  const [picked, setPicked] = useState<Picked>({ id: null, run: 0, auto: false });
  const pick = useCallback((id: string | null) => {
    introduced = true;
    setPicked(({ run }) => ({ id, run: run + 1, auto: false }));
  }, []);

  useEffect(() => {
    const onRoute = (event: Event) => pick((event as ShowRouteEvent).detail.id);
    window.addEventListener(SHOW_ROUTE, onRoute);
    return () => window.removeEventListener(SHOW_ROUTE, onRoute);
  }, [pick]);

  useEffect(() => {
    if (frame.current) drawOnPlot(frame.current, picked.id);
  }, [frame, picked]);

  const newest = routes?.[0]?.id;
  useEffect(() => {
    const element = frame.current;
    if (!element || !newest || !waiting || introduced) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          observer.disconnect();
          if (introduced) return;
          introduced = true;
          setPicked(({ run }) => ({ id: newest, run: run + 1, auto: true }));
        }, AUTO_DELAY_MS);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [frame, newest, waiting]);

  return { picked, route: routes?.find(({ id }) => id === picked.id), pick };
}

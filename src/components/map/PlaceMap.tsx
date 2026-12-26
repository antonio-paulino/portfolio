"use client";

import MapOutlined from "@mui/icons-material/MapOutlined";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useResolvedTheme } from "@/components/theme/useTheme";
import { drawingPanel } from "@/components/ui/frame-styles";
import { textLinkStyles } from "@/components/ui/TextLink";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/locales";
import { SHOW_PLACE, SHOW_ROUTE, type ShowPlaceEvent } from "@/lib/map-events";
import { cn } from "@/lib/utils";
import type { MapPoint } from "./map-points";
import { RoutePicker, type MapRoute } from "./RoutePicker";
import { useRoutes } from "./useRoutes";

type PlaceMapProps = {
  points: readonly MapPoint[];
  /** The same points drawn on the server (`PlotMap`): the panel until the map is loaded. */
  plot: ReactNode;
  /** Trips that can be drawn over the points, picked in a strip under the panel. */
  routes?: readonly MapRoute[];
  label: string;
  locale: Locale;
  t: Dictionary["map"];
};
type Status = "idle" | "loading" | "ready" | "error";
type Created = Awaited<ReturnType<typeof import("./create-map").createMap>>;

/**
 * The map panel (travel places): the places plotted as a drawing, then
 * the interactive map in the same frame. Nothing is fetched until the
 * visitor asks for it, with the button or by picking a place name on the page (a
 * `ShowOnMap` button, which also flies there). MapLibre is removed on unmount. The page
 * always lists the same places as text. A picked route is drawn on whichever of the two is shown.
 */
export function PlaceMap({ points, plot, routes, label, locale, t }: PlaceMapProps) {
  const frame = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const created = useRef<Promise<Created> | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const { picked, route, pick } = useRoutes(frame, routes, status === "idle");
  const shownRoute = useRef<MapRoute | undefined>(undefined);

  // Loads the map once; later calls get the same promise.
  const load = useCallback(() => {
    const element = container.current;
    if (!element) return null;
    created.current ??= import("./create-map")
      .then(({ createMap }) => createMap(element, { points, locale, t }))
      .then((result) => {
        result.route(shownRoute.current);
        result.map.once("load", () => setStatus("ready"));
        // Before the first load, an error (no WebGL context, the style or tiles blocked) is fatal.
        result.map.once("error", () => setStatus((current) => (current === "ready" ? current : "error")));
        return result;
      });
    setStatus((current) => (current === "idle" ? "loading" : current));
    created.current.catch(() => setStatus("error"));
    return created.current;
  }, [points, locale, t]);

  useEffect(() => {
    const scrollToMap = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      frame.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    };
    const onShow = (event: Event) => {
      const { id } = (event as ShowPlaceEvent).detail;
      scrollToMap();
      load()?.then(({ focus }) => focus(id));
    };
    window.addEventListener(SHOW_PLACE, onShow);
    window.addEventListener(SHOW_ROUTE, scrollToMap);
    return () => {
      window.removeEventListener(SHOW_PLACE, onShow);
      window.removeEventListener(SHOW_ROUTE, scrollToMap);
    };
  }, [load]);

  useEffect(() => {
    shownRoute.current = route;
    created.current?.then((map) => map.route(route)).catch(() => {});
  }, [route, picked]);

  // The style is built from the CSS tokens, so a theme change rebuilds a map already shown.
  const theme = useResolvedTheme();
  const shownIn = useRef(theme);
  useEffect(() => {
    if (shownIn.current === theme) return;
    shownIn.current = theme;
    const previous = created.current;
    if (!previous) return;
    created.current = null;
    previous.then(({ map }) => map.remove()).catch(() => {});
    load();
  }, [theme, load]);

  useEffect(
    () => () => {
      created.current?.then(({ map }) => map.remove()).catch(() => {});
    },
    [],
  );

  return (
    <>
      <div
        ref={frame}
        role="region"
        aria-label={label}
        className={cn("place-map relative overflow-hidden", drawingPanel, status !== "idle" && "h-[420px] lg:h-[520px]")}
      >
        {/* The drawing stays, faded, until the tiles are in. */}
        {status !== "ready" && (
          <div className={cn("transition-opacity", status !== "idle" && "opacity-30")}>{plot}</div>
        )}
        {/* Sized by its parent: MapLibre sets `position: relative` on it (unlayered CSS beats utilities). */}
        <div className={cn("absolute inset-0", status === "idle" && "pointer-events-none")}>
          <div ref={container} className="size-full" />
        </div>
        {status === "idle" && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-line px-6 py-5 max-lg:border-t md:px-12 lg:absolute lg:right-12 lg:bottom-8 lg:flex-row-reverse lg:p-0">
            <button type="button" onClick={() => load()} className={cn(textLinkStyles.pill, "cursor-pointer bg-canvas")}>
              <MapOutlined aria-hidden="true" sx={{ fontSize: 16 }} />
              {t.show}
            </button>
            <p className="font-mono text-xs text-ink-secondary lg:max-w-56 lg:text-right lg:[text-shadow:0_0_3px_var(--color-canvas),0_0_3px_var(--color-canvas),0_0_6px_var(--color-canvas)]">{t.showNote}</p>
          </div>
        )}
        {(status === "loading" || status === "error") && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center font-mono text-xs text-ink-primary">
            {/* A solid ground: the tiles may already be drawing behind it. */}
            <span className="rounded-2xl border border-line-strong bg-canvas px-3 py-1.5">{status === "error" ? t.unavailable : t.loading}</span>
          </p>
        )}
      </div>
      {routes && routes.length > 0 && <RoutePicker routes={routes} active={route} run={picked.run} announce={!picked.auto} onChange={pick} t={t.routes} />}
    </>
  );
}

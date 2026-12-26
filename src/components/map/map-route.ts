import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import { europe } from "@/lib/europe";
import { ROUTE_DELAY_MS, routeMs } from "@/lib/route-pace";
import type { MapPoint } from "./map-points";
import type { Palette } from "./map-style";
import type { MapRoute } from "./RoutePicker";

/**
 * Shows a route on `PlotMap`'s drawing, or none: the drawing zooms to it (`--k`, `--x`, `--y`
 * for its two sizes), and its line and stops play from the start (styles/map.css).
 */
export function drawOnPlot(frame: HTMLElement, id: string | null) {
  const svg = frame.querySelector<SVGSVGElement>("svg[data-plot]");
  if (!svg) return;
  let shown: SVGElement | undefined;
  for (const group of svg.querySelectorAll<SVGElement>("[data-route]")) {
    group.removeAttribute("data-on");
    if (group.dataset.route === id) shown = group;
  }
  // Read between the two changes, so picking the same route again replays it.
  svg.getBoundingClientRect();
  shown?.setAttribute("data-on", "");
  svg.toggleAttribute("data-routed", shown !== undefined);
  for (const layout of ["wide", "narrow"] as const) {
    const values = shown?.dataset[layout]?.split(" ");
    ["k", "x", "y"].forEach((name, i) => {
      if (values) svg.style.setProperty(`--${layout}-${name}`, values[i]);
      else svg.style.removeProperty(`--${layout}-${name}`);
    });
  }
}

/**
 * The same route on the interactive map: a line under the points, added before them. Returns
 * `route(picked, fit)`, which brings the stops into view and draws the line through them, or
 * clears it and goes back to Europe.
 */
export function addRoute(map: MapLibreMap, points: readonly MapPoint[], p: Palette) {
  const line = (coordinates: [number, number][]) =>
    ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } }) as const;
  map.addSource("route", { type: "geojson", data: line([]) });
  map.addLayer({
    id: "route",
    type: "line",
    source: "route",
    layout: { "line-join": "round", "line-cap": "round" },
    paint: { "line-color": p.accent, "line-width": 2 },
  });
  let frame = 0;
  let drawn = false;
  map.once("remove", () => cancelAnimationFrame(frame));

  return function route(picked: MapRoute | undefined, fit = true) {
    cancelAnimationFrame(frame);
    const show = (coordinates: [number, number][]) => map.getSource<GeoJSONSource>("route")?.setData(line(coordinates));
    const stops = (picked?.places ?? []).flatMap(({ id, at }) => {
      const point = points.find((entry) => entry.id === id);
      return point ? [{ at, to: [point.lon, point.lat] as [number, number] }] : [];
    });
    if (stops.length < 2) {
      show([]);
      if (drawn && fit) map.fitBounds([europe.west, europe.south, europe.east, europe.north], { duration: 1200 });
      drawn = false;
      return;
    }
    drawn = true;
    if (fit) {
      const [lons, lats] = [stops.map(({ to }) => to[0]), stops.map(({ to }) => to[1])];
      map.fitBounds([Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)], { padding: 64, maxZoom: 8, duration: 1200 });
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(stops.map(({ to }) => to));
      return;
    }
    show([]);
    const start = performance.now() + ROUTE_DELAY_MS;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / routeMs(stops.length));
      if (progress > 0) show(upTo(stops, progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
}

/** The line as far as `progress` (0–1): the stops already reached, then a point on the way to the next. */
function upTo(stops: readonly { at: number; to: [number, number] }[], progress: number): [number, number][] {
  const reached = stops.filter(({ at }) => at <= progress);
  const [last, next] = [reached.at(-1), stops[reached.length]];
  const line = reached.map(({ to }) => to);
  if (!last || !next) return line;
  const t = (progress - last.at) / (next.at - last.at);
  return [...line, [last.to[0] + (next.to[0] - last.to[0]) * t, last.to[1] + (next.to[1] - last.to[1]) * t]];
}

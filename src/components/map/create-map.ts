// Here, not in PlaceMap: it comes with this chunk, so no page (or link to one) loads it before the map is asked for.
import "maplibre-gl/dist/maplibre-gl.css";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/locales";
import { europe } from "@/lib/europe";
import { addPoints, type MapPoint } from "./map-points";
import { addRoute } from "./map-route";
import { mapStyle, readPalette } from "./map-style";
import type { MapRoute } from "./RoutePicker";

/** Same-origin copy of MapLibre's worker, written to `public/maplibre/` by `scripts/copy-maplibre-worker.mjs`. */
const workerUrl = "/maplibre/maplibre-gl-worker.js";

type Options = { points: readonly MapPoint[]; locale: Locale; t: Dictionary["map"] };

/**
 * Loads MapLibre (its own chunk, only once the visitor asks for the map) and builds it:
 * Europe in view, cooperative gestures (Ctrl/⌘ + scroll, two fingers) so the page
 * still scrolls, zoom buttons, no rotation or tilt, and the point layers once the style
 * loads. `focus(id)` flies to a point and `route(picked)` draws a trip through several (none
 * clears it); calls made before the load wait for it.
 */
export async function createMap(container: HTMLElement, { points, locale, t }: Options) {
  const maplibre = await import("maplibre-gl");
  maplibre.setWorkerUrl(`${workerUrl}?v=${maplibre.getVersion()}`);
  const palette = readPalette();

  const map = new maplibre.Map({
    container,
    style: mapStyle(locale, palette, points.map(({ name }) => name)),
    bounds: [europe.west, europe.south, europe.east, europe.north],
    maxZoom: 16,
    cooperativeGestures: true,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    attributionControl: { compact: true },
    locale: {
      "Map.Title": t.controls.title,
      "NavigationControl.ZoomIn": t.controls.zoomIn,
      "NavigationControl.ZoomOut": t.controls.zoomOut,
      "Popup.Close": t.controls.close,
      "AttributionControl.ToggleAttribution": t.controls.attribution,
      "CooperativeGesturesHandler.WindowsHelpText": t.controls.ctrlScroll,
      "CooperativeGesturesHandler.MacHelpText": t.controls.cmdScroll,
      "CooperativeGesturesHandler.MobileHelpText": t.controls.twoFingers,
    },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
  let focusPoint: ((id: string) => void) | undefined;
  let pending: string | undefined;
  let drawRoute: ReturnType<typeof addRoute> | undefined;
  let picked: MapRoute | undefined;
  map.on("load", () => {
    drawRoute = addRoute(map, points, palette);
    focusPoint = addPoints(map, maplibre.Popup, points, palette);
    drawRoute(picked, !pending);
    if (pending) focusPoint(pending);
    // MapLibre opens the credits at first; on a narrow map they cover too much, so they
    // start behind their ⓘ button there.
    if (container.clientWidth < 640) {
      const credits = container.querySelector("details.maplibregl-ctrl-attrib");
      credits?.removeAttribute("open");
      credits?.classList.remove("maplibregl-compact-show");
    }
  });
  const focus = (id: string) => {
    if (focusPoint) focusPoint(id);
    else pending = id;
  };
  const route = (next: MapRoute | undefined) => {
    picked = next;
    drawRoute?.(next);
  };
  return { map, focus, route };
}

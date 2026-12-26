import type { MapOptions } from "maplibre-gl";
import type { Locale } from "@/i18n/locales";

type Style = Exclude<MapOptions["style"], string | undefined>;
type Layer = Style["layers"][number];

/** Every map request goes here: tiles (TileJSON at `/planet`) and label fonts. Allowed in the CSP. */
export const mapOrigin = "https://tiles.openfreemap.org";

/** Site colour tokens, read from `:root` so the map follows `globals.css` (MapLibre needs real colours). */
export type Palette = Record<"canvas" | "surface" | "line" | "ink" | "inkSecondary" | "accent", string>;

export function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  return {
    canvas: token("canvas"),
    surface: token("surface"),
    line: token("line-strong"),
    ink: token("ink-primary"),
    inkSecondary: token("ink-secondary"),
    accent: token("accent-interactive"),
  };
}

export const fonts = { regular: ["Noto Sans Regular"], bold: ["Noto Sans Bold"] };

/** The zoom from which our own places show their name (past every cluster, see `map-points.ts`). */
export const namesFrom = 12;

const source = "openmaptiles";
const zoomed = (stops: number[]) => ["interpolate", ["linear"], ["zoom"], ...stops] as never;

/**
 * A quiet dark basemap in the site palette, from OpenFreeMap's OpenMapTiles vector tiles:
 * land in surface, sea in canvas, thin borders and roads, and place names in the page's
 * language (falling back to the Latin or local name). A city in `ownNames` drops its label
 * where `map-points.ts` starts to write that name beside the dot, so it is not there twice.
 */
export function mapStyle(locale: Locale, p: Palette, ownNames: readonly string[] = []): Style {
  const name = ["coalesce", ["get", `name:${locale}`], ["get", "name:latin"], ["get", "name"]] as never;
  const isOwn = ["any", ...["name", "name:latin", "name:en", `name:${locale}`].map((key) => ["in", ["to-string", ["get", key]], ["literal", ownNames]])];
  const unlessOwn = (opacity: number) => ["step", ["zoom"], opacity, namesFrom, ["case", isOwn, 0, opacity]] as never;
  const label = (id: string, filter: unknown, extra: Partial<Layer> & Record<string, unknown>): Layer =>
    ({
      id,
      type: "symbol",
      source,
      "source-layer": "place",
      filter,
      ...extra,
      layout: { "text-field": name, "text-font": fonts.regular, "text-max-width": 8, ...(extra.layout as object) },
      paint: { "text-halo-color": p.canvas, "text-halo-width": 1.2, ...(extra.paint as object) },
    }) as Layer;

  return {
    version: 8,
    glyphs: `${mapOrigin}/fonts/{fontstack}/{range}.pbf`,
    sources: { [source]: { type: "vector", url: `${mapOrigin}/planet` } },
    layers: [
      { id: "land", type: "background", paint: { "background-color": p.surface } },
      {
        id: "water",
        type: "fill",
        source,
        "source-layer": "water",
        filter: ["!=", ["get", "brunnel"], "tunnel"],
        paint: { "fill-color": p.canvas },
      },
      {
        id: "rivers",
        type: "line",
        source,
        "source-layer": "waterway",
        minzoom: 8,
        filter: ["==", ["get", "class"], "river"],
        paint: { "line-color": p.canvas, "line-width": zoomed([8, 0.6, 14, 2.5]) },
      },
      {
        id: "roads-minor",
        type: "line",
        source,
        "source-layer": "transportation",
        minzoom: 10,
        filter: ["match", ["get", "class"], ["secondary", "tertiary", "minor"], true, false],
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": p.line, "line-opacity": 0.7, "line-width": zoomed([10, 0.4, 16, 3]) },
      },
      {
        id: "roads-major",
        type: "line",
        source,
        "source-layer": "transportation",
        minzoom: 6,
        filter: ["match", ["get", "class"], ["motorway", "trunk", "primary"], true, false],
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": p.line, "line-width": zoomed([6, 0.5, 16, 4]) },
      },
      {
        id: "borders-regions",
        type: "line",
        source,
        "source-layer": "boundary",
        minzoom: 5,
        filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": p.line, "line-dasharray": [2, 2], "line-width": 0.7 },
      },
      {
        id: "borders-countries",
        type: "line",
        source,
        "source-layer": "boundary",
        filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1], ["!=", ["get", "disputed"], 1]],
        paint: { "line-color": p.inkSecondary, "line-opacity": 0.35, "line-width": zoomed([2, 0.6, 8, 1.4]) },
      },
      label("places-towns", ["match", ["get", "class"], ["town", "village"], true, false], {
        minzoom: 8,
        layout: { "text-size": zoomed([8, 11, 14, 14]) },
        paint: { "text-color": p.inkSecondary, "text-opacity": unlessOwn(1) },
      }),
      label("places-cities", ["==", ["get", "class"], "city"], {
        minzoom: 4,
        layout: { "text-size": zoomed([4, 11, 10, 16]) },
        paint: { "text-color": p.ink, "text-opacity": unlessOwn(0.85) },
      }),
      label("places-countries", ["==", ["get", "class"], "country"], {
        maxzoom: 7,
        layout: { "text-size": zoomed([2, 10, 6, 13]), "text-transform": "uppercase", "text-letter-spacing": 0.12 },
        paint: { "text-color": p.inkSecondary },
      }),
    ],
  };
}

/**
 * Places plotted from their own coordinates, for the drawing shown before the real map is
 * loaded (`map/PlotMap`). Pure: a Web Mercator projection of Europe (the map's first view), a graticule
 * every 5°, the coastline, and labels placed greedily where they cover no dot and no other label.
 */
import coastLines from "@/assets/europe-coast.json";
import { europe } from "./europe";
import { boxAround, isFree, placeLabel, type Box, type PlotLabel } from "./plot-labels";

export type PlotPoint = { id: string; name: string; count: number; lon: number; lat: number };
/** A dot in the drawing's units; the label's place is relative to it. */
export type PlotDot = { id: string; name: string; x: number; y: number; r: number; visited: boolean; label?: PlotLabel };

export const plotSize = { width: 1200, height: 520 };

const step = 5;
const mercator = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const round = (n: number) => Math.round(n * 10) / 10;

const { width, height } = plotSize;
const [south, north] = [mercator(europe.south), mercator(europe.north)];
const scale = Math.min(width / (europe.east - europe.west), height / (north - south));

/** Coordinates to the drawing's units. */
export const project = (lon: number, lat: number) => ({
  x: width / 2 + (lon - (europe.east + europe.west) / 2) * scale,
  y: height / 2 - (mercator(lat) - (north + south) / 2) * scale,
});

export function plotPoints(points: readonly PlotPoint[]): PlotDot[] {
  const taken: Box[] = points.map((point) => boxAround(project(point.lon, point.lat), 7));
  const free = (box: Box) => isFree(box, taken);
  // The most visited places choose their label's side first.
  return points
    .toSorted((a, b) => b.count - a.count)
    .map((point) => {
      const at = project(point.lon, point.lat);
      const placed = placeLabel(point.name, at, free);
      if (placed) taken.push(placed.box);
      const visited = point.count > 0;
      return { id: point.id, name: point.name, x: round(at.x), y: round(at.y), r: visited ? Math.min(3 + point.count, 9) : 4, visited, label: placed?.label };
    });
}

/** A line every 5°, running past the edges so a zoomed view near one still has them. */
export function graticule(): string {
  let path = "";
  for (let lon = -30; lon <= 50; lon += step) path += `M${round(project(lon, 0).x)} ${-height}V${height * 2}`;
  for (let lat = 25; lat <= 70; lat += step) path += `M${-width} ${round(project(0, lat).y)}H${width * 2}`;
  return path;
}

/** Europe's coastline as one path (`scripts/make-coast.mjs`), in relative steps to keep it short. */
export function coastline(): string {
  return coastLines
    .map((line) => {
      let [x, y] = [0, 0];
      let path = "";
      for (let i = 0; i < line.length; i += 2) {
        const point = project(line[i] / 100, line[i + 1] / 100);
        const [nextX, nextY] = [round(point.x), round(point.y)];
        path += `${i === 0 ? "M" : i === 2 ? "l" : " "}${round(nextX - x)} ${round(nextY - y)}`;
        [x, y] = [nextX, nextY];
      }
      return path;
    })
    .join("");
}

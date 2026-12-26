/**
 * Writes src/assets/europe-coast.json, the coastline behind the plotted map (`lib/plot-map.ts`),
 * from Natural Earth's 1:50m land polygons (public domain, naturalearthdata.com):
 *   node scripts/make-coast.mjs <ne_50m_land.geojson>
 * Each line is a flat list of hundredths of a degree: lon, lat, lon, lat…
 */
import { readFileSync, writeFileSync } from "node:fs";

/** Wider than the first view, so a zoom near its edge still has a coast. */
const area = { west: -32, south: 27, east: 52, north: 67 };
/** In degrees: how far the simplified line may stray, and the smallest island kept. */
const tolerance = 0.06;
const smallest = 0.4;

const inside = ([lon, lat]) => lon > area.west && lon < area.east && lat > area.south && lat < area.north;

/** The ring cut into the runs of points inside the area. */
function clip(ring) {
  const runs = [[]];
  for (const point of ring) {
    if (inside(point)) runs.at(-1).push(point);
    else if (runs.at(-1).length > 0) runs.push([]);
  }
  return runs.filter((run) => run.length > 1);
}

function distance([x, y], [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const length = dx * dx + dy * dy;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Ramer–Douglas–Peucker. A closed ring works too: its first split is the point farthest from the start. */
function simplify(points) {
  if (points.length < 3) return points;
  let [index, farthest] = [0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const d = distance(points[i], points[0], points.at(-1));
    if (d > farthest) [index, farthest] = [i, d];
  }
  if (farthest < tolerance) return [points[0], points.at(-1)];
  return [...simplify(points.slice(0, index + 1)).slice(0, -1), ...simplify(points.slice(index))];
}

const span = (values) => Math.max(...values) - Math.min(...values);
const bigEnough = (line) => Math.max(span(line.map(([lon]) => lon)), span(line.map(([, lat]) => lat))) >= smallest;

const { features } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const lines = features
  .flatMap(({ geometry }) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates))
  .flat()
  .flatMap(clip)
  .filter(bigEnough)
  .map((line) => simplify(line).flatMap(([lon, lat]) => [Math.round(lon * 100), Math.round(lat * 100)]));

writeFileSync("src/assets/europe-coast.json", JSON.stringify(lines) + "\n");
console.log(`${lines.length} lines, ${lines.flat().length / 2} points`);

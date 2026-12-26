/** A trip on the plotted map: how close the drawing comes to it, and where its stops' names go there. Pure. */
import { boxAround, corners, isFree, placeLabel, type Box, type PlotLabel } from "./plot-labels";
import { plotSize, type PlotDot } from "./plot-map";

/** The point at the centre of the view, and how many times larger than the first view it is. */
export type PlotView = { k: number; x: number; y: number };

/**
 * The drawing at its two sizes. `wide` (from lg) keeps clear of the "Show map" button at the
 * bottom right. `narrow` is drawn wider than a phone's screen (`PlotMap`), which shows the
 * middle 706 units; its text is larger to come out readable.
 */
const layouts = {
  wide: { left: 100, right: 1100, top: 70, bottom: 420, text: 1 },
  narrow: { left: 247, right: 953, top: 0, bottom: 520, text: 20 / 11 },
};
export type PlotLayout = keyof typeof layouts;

/** Past this, the coast in view is too short to say which country it is. */
const closest = 4.5;

const round = (n: number) => Math.round(n * 100) / 100;

export function plotRoute(stops: readonly PlotDot[], layout: PlotLayout): { view: PlotView; labels: (PlotLabel | undefined)[] } {
  const { left, right, top, bottom, text } = layouts[layout];
  const pad = layout === "wide" ? 0 : 110;
  const [xs, ys] = [stops.map(({ x }) => x), stops.map(({ y }) => y)];
  const [west, east, north, south] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.max(1, Math.min(closest, (right - left - pad * 2) / (east - west || 1), (bottom - top - pad) / (south - north || 1)));
  // The route's centre goes to the middle of the room there is, not of the whole drawing.
  const view = {
    k: round(k),
    x: round((west + east) / 2 - ((left + right) / 2 - plotSize.width / 2) / k),
    y: round((north + south) / 2 - ((top + bottom) / 2 - plotSize.height / 2) / k),
  };

  const at = stops.map(({ x, y }) => ({ x: plotSize.width / 2 + (x - view.x) * k, y: plotSize.height / 2 + (y - view.y) * k }));
  const marks = at.map((point) => boxAround(point, 6 * text));
  const line = at.slice(1).flatMap((point, index) => alongLine(at[index], point));
  const names: Box[] = [];
  const within = (box: Box) => box[0] >= left - (layout === "wide" ? 90 : -8) && box[2] <= right + (layout === "wide" ? 90 : -8) && box[1] >= 0;
  const labels = stops.map(({ name }, index) => {
    // A stop visited twice is named once.
    if (stops.findIndex((stop) => stop.name === name) < index) return undefined;
    const clear = (box: Box) => within(box) && isFree(box, names) && isFree(box, marks);
    // Never beside another stop, whose name it would seem to be, if that can be helped; then off
    // the line where there is room (its halo keeps it readable where there is not).
    const others = at.filter((_, other) => other !== index).map((point) => boxAround(point, 16 * text));
    const own = (box: Box) => clear(box) && isFree(box, others);
    const attempts = [(box: Box) => own(box) && isFree(box, line), own, clear];
    const placed = attempts.map((free) => placeLabel(name, at[index], free, text, corners)).find(Boolean);
    if (placed) names.push(placed.box);
    return placed && { ...placed.label, x: round(placed.label.x), y: round(placed.label.y) };
  });
  return { view, labels };
}

/** Small boxes along a leg, leaving out its ends (the stops have their own). */
function alongLine(from: { x: number; y: number }, to: { x: number; y: number }): Box[] {
  const count = Math.floor(Math.hypot(to.x - from.x, to.y - from.y) / 6);
  return Array.from({ length: count }, (_, i) => boxAround({ x: from.x + ((to.x - from.x) * i) / count, y: from.y + ((to.y - from.y) * i) / count }, 1));
}

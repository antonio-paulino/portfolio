/** Greedy label placement for the plotted map (`plot-map.ts`, `plot-route.ts`). Pure. */
type Point = { x: number; y: number };
export type Box = readonly [left: number, top: number, right: number, bottom: number];
/** Relative to the dot it names. */
export type PlotLabel = { x: number; y: number; anchor: "start" | "middle" | "end" };

export const boxAround = ({ x, y }: Point, radius: number): Box => [x - radius, y - radius, x + radius, y + radius];

export const isFree = (box: Box, taken: readonly Box[]) =>
  !taken.some((other) => box[0] < other[2] && box[2] > other[0] && box[1] < other[3] && box[3] > other[1]);

/** Right, left, above, below, then lower left, at the size of an 11-unit label. */
const sides = [
  { x: 11, y: 4, anchor: "start" },
  { x: -11, y: 4, anchor: "end" },
  { x: 0, y: -12, anchor: "middle" },
  { x: 0, y: 20, anchor: "middle" },
  { x: -11, y: 14, anchor: "end" },
] as const satisfies readonly PlotLabel[];

/** For a route's few stops only: among many dots, a name at a corner reads as the next dot's. */
export const corners = [
  { x: 11, y: 14, anchor: "start" },
  { x: 11, y: -8, anchor: "start" },
  { x: -11, y: -8, anchor: "end" },
] as const satisfies readonly PlotLabel[];

/** The first side that is free; none means no label. `zoom` scales the label (1: 11 units, 7 per character). */
export function placeLabel(name: string, at: Point, free: (box: Box) => boolean, zoom = 1, more: readonly PlotLabel[] = []): { label: PlotLabel; box: Box } | undefined {
  const width = (name.length * 7 + 4) * zoom;
  for (const side of [...sides, ...more]) {
    const label = { x: side.x * zoom, y: side.y * zoom, anchor: side.anchor };
    const x = at.x + label.x;
    const left = side.anchor === "start" ? x - 2 * zoom : side.anchor === "end" ? x + 2 * zoom - width : x - width / 2;
    const box: Box = [left, at.y + label.y - 11 * zoom, left + width, at.y + label.y + 3 * zoom];
    if (free(box)) return { label, box };
  }
  return undefined;
}

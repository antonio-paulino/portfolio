/** The pace of a route drawing itself, shared by the drawing, its list of stops and the interactive map. */

/** The line sets off once the zoom has nearly settled (styles/map.css). */
export const ROUTE_DELAY_MS = 500;

/** About as long for each leg, whatever the trip. */
export const routeMs = (stops: number) => 300 + stops * 250;

/** When the line reaches a stop, as a CSS delay. `at` is its share of the way (0–1). */
export const arrival = (at: number, stops: number) => `${Math.round(ROUTE_DELAY_MS + at * routeMs(stops))}ms`;

/** How far along the line each point is, from 0 (the first) to 1 (the last). */
export function shares(points: readonly { x: number; y: number }[]): number[] {
  let length = 0;
  const lengths = points.map((point, index) => {
    const previous = points[index - 1];
    if (previous) length += Math.hypot(point.x - previous.x, point.y - previous.y);
    return length;
  });
  return lengths.map((value) => (length === 0 ? 0 : Math.round((value / length) * 1000) / 1000));
}

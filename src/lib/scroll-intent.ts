/** Nothing to go back to before this, in pixels. */
const THRESHOLD = 400;
/** How far up the page has to go, in one go, to mean "I am going back". */
const UP = 24;
/** How far down to mean "I am reading on". */
const DOWN = 8;

export type ScrollIntent = {
  y: number;
  /** Pixels since the direction last changed: negative going up. */
  run: number;
  /** Whether to offer the way back to the top. */
  visible: boolean;
};

/**
 * Follows the scroll and tells whether the reader is going back up. It adds up small steps, so a
 * slow drag counts and a resting finger doesn't, and `end`, the last position of the page, leaves
 * out the bounce past the bottom on iOS, which comes back up by itself.
 */
export function followScroll(before: ScrollIntent, position: number, end: number): ScrollIntent {
  const y = Math.min(Math.max(position, 0), Math.max(end, 0));
  const step = y - before.y;
  const run = Math.sign(step) === -Math.sign(before.run) ? step : before.run + step;
  if (y <= THRESHOLD) return { y, run, visible: false };
  return { y, run, visible: run <= -UP || (before.visible && run < DOWN) };
}

/** With a mouse there is room for the button beside the text, so it only needs the distance. */
export const isFarDown = (y: number) => y > THRESHOLD;

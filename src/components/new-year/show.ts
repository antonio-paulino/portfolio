/** `burst` opens round, `small` is quick, `willow` opens wide and its sparks hang down. */
type Kind = "burst" | "small" | "willow";

/** Where it bursts (% of the window), its width (% of the shorter side) and when it goes up (s). */
type Rocket = { kind: Kind; left: number; top: number; size: number; at: number };

/** Midnight, on whatever page is open. */
export const midnightShow: Rocket[] = [
  { kind: "burst", left: 20, top: 30, size: 36, at: 0 },
  { kind: "small", left: 78, top: 18, size: 18, at: 0.6 },
  { kind: "burst", left: 82, top: 32, size: 42, at: 1.2 },
  { kind: "small", left: 34, top: 14, size: 16, at: 1.9 },
  { kind: "willow", left: 12, top: 26, size: 50, at: 2.6 },
  { kind: "small", left: 90, top: 56, size: 20, at: 3.4 },
  { kind: "burst", left: 64, top: 15, size: 30, at: 4 },
  { kind: "small", left: 10, top: 60, size: 18, at: 4.6 },
  { kind: "burst", left: 88, top: 24, size: 38, at: 5.3 },
  { kind: "small", left: 24, top: 16, size: 20, at: 6 },
  { kind: "small", left: 72, top: 44, size: 16, at: 6.3 },
  { kind: "willow", left: 18, top: 26, size: 58, at: 7.2 },
  { kind: "willow", left: 82, top: 24, size: 62, at: 7.6 },
];

/** Whoever opens the home page on 1 January: shorter, with the same ending. */
export const dayShow: Rocket[] = [
  { kind: "burst", left: 82, top: 30, size: 42, at: 0.4 },
  { kind: "small", left: 24, top: 18, size: 18, at: 1.1 },
  { kind: "burst", left: 16, top: 32, size: 36, at: 1.8 },
  { kind: "small", left: 66, top: 14, size: 18, at: 2.6 },
  { kind: "willow", left: 18, top: 26, size: 58, at: 3.5 },
  { kind: "willow", left: 82, top: 24, size: 62, at: 3.9 },
];

/** On a phone the text fills the middle: they burst above the title or under the buttons. */
export const phoneTop = (top: number) => (top < 50 ? 4 + top * 0.35 : 76);

/** How far the sparks reach, in turn, so a burst fills like a flower instead of a ring. */
const reach = [98, 56, 80, 40];

function sparks(count: number, path: (cos: number, sin: number, i: number) => number[][]): string[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI;
    const [from, ...rest] = path(Math.cos(angle), Math.sin(angle), i).map((point) => point.map((n) => n.toFixed(1)).join(" "));
    return `M${from}${rest.length > 1 ? "Q" : "L"}${rest.join(" ")}`;
  });
}

const round = (cos: number, sin: number, i: number) => {
  const r = reach[i % reach.length];
  return [[cos * 6, sin * 6], [cos * r, sin * r]];
};

/** The sparks of each kind, as lines from the middle outwards in a 200 × 200 box. */
export const sparkPaths: Record<Kind, string[]> = {
  burst: sparks(32, round),
  small: sparks(16, round),
  willow: sparks(28, (cos, sin, i) => {
    const r = i % 2 ? 62 : 92;
    return [[cos * 4, sin * 4], [cos * r * 0.85, sin * r * 0.7 - 14], [cos * r, sin * r * 0.7 + 48]];
  }),
};

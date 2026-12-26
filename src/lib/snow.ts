/** Whether it snows on the site: from 1 December to 6 January, on the visitor's own calendar. */
export function isSnowSeason(date: Date): boolean {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

export type Flake = {
  /** A dot, a small six-armed crystal, or a big blurred flake right in front of the eye. */
  kind: "dot" | "crystal" | "soft";
  /** Across the window, in %. */
  left: number;
  /** In px. */
  size: number;
  opacity: number;
  /** Seconds to fall the whole window. */
  fall: number;
  /** Seconds into the fall at the start, so the window is already full of snow. */
  start: number;
  /** How far it swings to the side, in px, and for how many seconds. */
  swing: number;
  swingTime: number;
};

const fraction = (value: number) => value - Math.floor(value);
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * `count` flakes, always the same ones: spread with irrational steps, which look random but
 * never bunch up. The nearer a flake, the bigger, clearer and faster it is.
 */
export function makeFlakes(count: number): Flake[] {
  return Array.from({ length: count }, (_, i) => {
    const near = fraction(i * 0.7549 + 0.3);
    const kind = i % 5 === 0 ? "crystal" : i % 6 === 2 ? "soft" : "dot";
    const fall = kind === "soft" ? 14 - near * 3 : 26 - near * 10;
    return {
      kind,
      left: round(fraction(i * 0.618034 + 0.1) * 100),
      size: round({ dot: 2.6 + near * 2.2, crystal: 9 + near * 7, soft: 16 + near * 14 }[kind]),
      opacity: round(kind === "soft" ? 0.14 + near * 0.1 : 0.25 + near * 0.4),
      fall: round(fall),
      start: round(fraction(i * 0.5698 + 0.5) * fall),
      swing: round(10 + fraction(i * 0.4142) * 22),
      swingTime: round(4 + fraction(i * 0.7321) * 4),
    };
  });
}

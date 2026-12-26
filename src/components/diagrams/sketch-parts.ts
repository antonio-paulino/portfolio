import { active, box, dot, filled } from "./strokes";

/**
 * The blue parts of a `ProjectSketch`, spread on the element that draws them. They look like
 * the plain strokes until `SketchMotion` plays the drawing (styles/motion.css, `.sketch`).
 */

/** The path that carries something: it draws itself first. */
export const wire = { pathLength: 1, className: `${active} sketch-wire` } as const;

const part = (look: string, delay: number) => ({ className: `${look} sketch-part`, style: { animationDelay: `${delay}ms` } });

/** What the path carries, one after another: `n` is its turn. */
export const piece = (n: number) => part(filled, 110 + n * 45);
export const point = (n: number) => part(dot, 110 + n * 45);

/** The bars of a track rise from left to right. */
export const bar = (n: number, played: boolean) => ({
  className: `${played ? filled : box} sketch-bar`,
  style: { animationDelay: `${n * 18}ms` },
});

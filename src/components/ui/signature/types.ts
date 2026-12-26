/** One pen stroke. `w` is its relative length, used to pace the draw-on animation. */
export type Stroke = { d: string; w?: number };

export type SignatureArt = {
  viewBox: string;
  strokeWidth: number;
  /** Applied to the whole drawing (slant, rotation). */
  transform?: string;
  strokes: Stroke[];
};

/** A zero-length segment: with a round cap it renders as a dot (i-dots, full stops). */
export const dot = (x: number, y: number): Stroke => ({ d: `M${x} ${y} l0.01 0`, w: 0.3 });

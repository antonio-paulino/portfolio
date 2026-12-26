import type { Stroke } from "./types";

/*
 * A small cursive alphabet for the script and brushed variants and the New Year greeting. Every glyph is a
 * relative path (lower-case commands) that starts at its own baseline-left corner,
 * so a word is just `M x baseline` + the glyph, advanced by its width.
 * x-height is 14 units; ascenders and capitals rise well above it.
 */
const glyphs: Record<string, { w: number; d: string }> = {
  A: { w: 28, d: "c6 -14 14 -32 20 -42 c1 14 3 30 6 42 m-20 -14 c6 -3 14 -3 20 0" },
  P: { w: 32, d: "m4 6 c2 -14 4 -30 6 -44 c10 -6 24 -2 22 8 c-2 9 -14 12 -24 10" },
  F: { w: 24, d: "m8 2 c3 -12 6 -28 8 -40 m-14 4 c8 -5 20 -7 30 -6 m-26 20 c6 -2 12 -3 17 -2" },
  H: { w: 28, d: "m5 1 c2 -14 4 -28 6 -40 m16 -2 c-3 14 -5 28 -6 43 m-19 -20 c7 -3 15 -4 22 -3" },
  a: { w: 12, d: "m10 -12 c-3 -3 -10 -1 -10 5 c0 6 8 8 10 -2 m0 -5 c0 6 0 13 2 14" },
  e: { w: 10, d: "m0 -5 c5 0 9 -3 8 -7 c-1 -4 -8 -2 -8 5 c0 8 7 8 11 3" },
  i: { w: 4, d: "m1 -13 c0 5 0 10 1 13 m-1 -19 l0.01 0" },
  l: { w: 5, d: "c3 -8 6 -20 4 -26 c-2 -4 -5 2 -5 10 c0 8 0 14 3 16" },
  n: { w: 12, d: "c0 -5 0 -10 1 -14 c0 5 0 10 0 14 c1 -8 4 -14 7 -14 c3 0 4 6 4 14" },
  o: { w: 11, d: "m6 -14 c-4 0 -6 4 -6 8 c0 4 3 6 6 6 c3 0 5 -3 5 -7 c0 -4 -2 -7 -5 -7" },
  ó: { w: 11, d: "m6 -14 c-4 0 -6 4 -6 8 c0 4 3 6 6 6 c3 0 5 -3 5 -7 c0 -4 -2 -7 -5 -7 m2 -4 l3 -5" },
  p: { w: 12, d: "m1 -14 c0 10 -1 20 -2 28 m2 -22 c1 -7 10 -9 10 -1 c0 8 -8 11 -10 5" },
  t: { w: 9, d: "m3 -24 c-1 8 -1 18 1 24 c1 1 3 0 4 -2 m-9 -14 h9" },
  u: { w: 12, d: "c0 -5 0 -10 0 -14 c0 6 0 14 5 14 c4 0 5 -8 5 -14 c0 5 0 10 2 14" },
  y: { w: 12, d: "m0 -14 c0 6 0 13 4 13 c4 0 5 -8 6 -13 c0 10 0 20 -4 25 c-3 4 -8 1 -4 -4 c2 -2 6 -5 10 -7" },
  z: { w: 11, d: "m0 -13 c3 -2 6 1 9 -1 c-2 6 -6 10 -9 14 c4 -3 7 1 11 -2" },
  "0": { w: 14, d: "m8 -24 c-6 0 -8 7 -8 13 c0 7 2 11 6 11 c5 0 7 -7 7 -13 c0 -6 -2 -11 -5 -11" },
  "1": { w: 8, d: "m0 -18 c3 -1 5 -4 6 -6 c0 8 -1 16 -1 24" },
  "2": { w: 14, d: "m1 -18 c1 -8 11 -8 11 -1 c0 7 -8 13 -12 18 c4 -2 8 1 14 -1" },
  "3": { w: 13, d: "m1 -21 c3 -5 11 -4 10 2 c-1 4 -5 5 -7 5 c5 0 9 2 8 7 c-1 7 -10 9 -12 3" },
  "4": { w: 14, d: "m6 -24 c-2 6 -4 11 -6 15 c5 -1 9 -1 14 -1 m-4 -7 c-1 6 -1 12 -2 17" },
  "5": { w: 13, d: "m12 -24 c-3 1 -6 1 -9 0 c-1 4 -1 7 -2 10 c4 -3 11 -1 11 5 c0 8 -9 11 -12 5" },
  "6": { w: 13, d: "m10 -24 c-6 3 -10 10 -10 17 c0 8 11 9 11 1 c0 -6 -8 -7 -11 -1" },
  "7": { w: 13, d: "m0 -22 c4 -2 8 0 13 -2 c-4 8 -7 16 -8 24 m-2 -12 h8" },
  "8": { w: 13, d: "m10 -20 c-2 -5 -10 -4 -9 1 c1 5 10 6 10 12 c0 8 -11 8 -11 1 c0 -6 9 -8 10 -14" },
  "9": { w: 13, d: "m11 -19 c-2 -6 -11 -5 -11 1 c0 6 9 6 11 -1 c0 8 -1 14 -4 19" },
};

const SPACE = 12;

/** Glyphs are relative paths, so scaling is just multiplying every number. */
const scalePath = (d: string, scale: number) =>
  scale === 1 ? d : d.replace(/-?\d*\.?\d+/g, (n) => String(Math.round(Number(n) * scale * 100) / 100));

/** How far `cursiveWord()` advances over a text, at scale 1. */
export function cursiveWidth(text: string, gap = 2): number {
  return Array.from(text).reduce((sum, char) => sum + (glyphs[char] ? glyphs[char].w + gap : SPACE), 0);
}

/** Lays a word out glyph by glyph (one stroke per glyph, i.e. a pen lift between letters). */
export function cursiveWord(text: string, x: number, baseline: number, gap = 2, scale = 1): Stroke[] {
  const strokes: Stroke[] = [];
  let cursor = x;
  for (const char of text) {
    const glyph = glyphs[char];
    if (!glyph) {
      cursor += SPACE * scale;
      continue;
    }
    strokes.push({ d: `M${cursor} ${baseline} ${scalePath(glyph.d, scale)}`, w: (glyph.w * scale) / 10 });
    cursor += (glyph.w + gap) * scale;
  }
  return strokes;
}

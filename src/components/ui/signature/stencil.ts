import { dot, type Stroke } from "./types";

/*
 * Stencil capitals for the monospace variant: 22 × 40 units on a 30-unit pitch,
 * broken where a stencil bridge would be. A fixed jitter sequence nudges every
 * point by under a unit, so the lettering reads as stamped by hand rather than set.
 */
const JITTER = [0.6, -0.4, 0.9, -0.8, 0.3, -0.6, 0.7, -0.2, 0.5, -0.9, 0.2, -0.5];
const TOP = 40;
const BASE = 80;
const PITCH = 30;

function letter(char: string, x: number, p: (x: number, y: number) => string): string[] {
  switch (char) {
    case "A":
      return [`M${p(x, BASE)} L${p(x + 11, TOP)} L${p(x + 22, BASE)}`, `M${p(x + 5, 64)} L${p(x + 9, 64)}`, `M${p(x + 13, 64)} L${p(x + 17, 64)}`];
    case "P":
      return [`M${p(x, BASE)} L${p(x, TOP)}`, `M${p(x + 4, TOP)} L${p(x + 12, TOP)} Q${p(x + 22, TOP)} ${p(x + 22, 50)} Q${p(x + 22, 60)} ${p(x + 12, 60)} L${p(x + 4, 60)}`];
    case "U":
      return [`M${p(x, TOP)} L${p(x, 70)} Q${p(x, BASE)} ${p(x + 9, BASE)}`, `M${p(x + 13, BASE)} Q${p(x + 22, BASE)} ${p(x + 22, 70)} L${p(x + 22, TOP)}`];
    case "L":
      return [`M${p(x, TOP)} L${p(x, BASE)} L${p(x + 20, BASE)}`];
    case "I":
      return [`M${p(x + 4, TOP)} L${p(x + 18, TOP)}`, `M${p(x + 11, 45)} L${p(x + 11, 75)}`, `M${p(x + 4, BASE)} L${p(x + 18, BASE)}`];
    case "N":
      return [`M${p(x, BASE)} L${p(x, TOP)} L${p(x + 22, BASE)} L${p(x + 22, TOP)}`];
    case "O":
      return [
        `M${p(x + 9, TOP)} Q${p(x, TOP)} ${p(x, 52)} L${p(x, 68)} Q${p(x, BASE)} ${p(x + 9, BASE)}`,
        `M${p(x + 13, BASE)} Q${p(x + 22, BASE)} ${p(x + 22, 68)} L${p(x + 22, 52)} Q${p(x + 22, TOP)} ${p(x + 13, TOP)}`,
      ];
    default:
      return [];
  }
}

/** Lays out `text` (A, P, U, L, I, N, O, "." and spaces) from `x`, with a dimension line underneath. */
export function stencil(text: string, x: number): Stroke[] {
  let k = 0;
  const p = (px: number, py: number) => `${(px + JITTER[k++ % JITTER.length]).toFixed(1)} ${(py + JITTER[k++ % JITTER.length]).toFixed(1)}`;

  const strokes: Stroke[] = [];
  let cursor = x;
  for (const char of text) {
    if (char === ".") {
      strokes.push(dot(cursor + 2, BASE));
      cursor += 12;
    } else if (char === " ") {
      cursor += 8;
    } else {
      strokes.push(...letter(char, cursor, p).map((d) => ({ d, w: 0.8 })));
      cursor += PITCH;
    }
  }

  const end = cursor - (PITCH - 22);
  strokes.push(
    { d: `M${x} 92 L${end} 92`, w: 2 },
    { d: `M${x} 88 L${x} 96`, w: 0.2 },
    { d: `M${end} 88 L${end} 96`, w: 0.2 },
  );
  return strokes;
}

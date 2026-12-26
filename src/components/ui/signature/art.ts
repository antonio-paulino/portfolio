import { cursiveWord } from "./cursive";
import { stencil } from "./stencil";
import { dot, type SignatureArt } from "./types";

export const signatureVariants = ["handwritten", "script", "monospace", "brushed"] as const;
export type SignatureVariant = (typeof signatureVariants)[number];

/**
 * Ink-pen signature: a wide looped "A" whose crossbar runs into "ntónio", a tall
 * "P" whose bowl flows into "aulino", and a fast underline that hooks back on itself.
 */
const handwritten: SignatureArt = {
  viewBox: "0 10 400 100",
  strokeWidth: 1.8,
  strokes: [
    { d: "M12 88 C22 64 34 34 46 18 C48 40 52 64 58 84 C60 90 42 74 26 62 C40 56 58 58 70 66", w: 3 },
    {
      d: "M70 66 C72 72 73 77 74 80 C76 66 84 58 88 64 C90 68 90 76 92 80 C96 70 100 50 102 40 C101 54 100 72 104 80 C106 82 110 80 112 76",
      w: 2.5,
    },
    {
      d: "M112 76 C112 66 120 60 126 64 C132 68 128 80 120 80 C114 80 114 70 122 66 C126 64 130 64 134 66 C136 70 138 76 138 80 C140 68 148 60 152 64 C154 68 154 76 156 80 C158 76 160 70 162 66 C163 72 163 78 166 80 C168 80 170 76 172 72 C172 64 182 60 186 64 C190 70 184 80 178 80 C172 80 172 70 180 66 C184 64 190 66 194 66",
      w: 4,
    },
    { d: "M94 54 L112 51", w: 0.5 },
    { d: "M121 54 L128 45", w: 0.4 },
    dot(164, 55),
    { d: "M214 30 C210 50 206 72 200 98", w: 1.5 },
    {
      d: "M206 36 C230 20 258 30 248 48 C242 60 222 62 210 56 C226 58 244 58 253 65 C246 61 236 65 236 73 C236 82 249 82 253 68 C252 74 252 78 256 80 C258 81 262 78 264 74 C266 70 266 76 270 80 C276 82 280 72 280 64 C280 72 280 78 284 80 C286 80 288 78 290 74 C294 64 300 42 298 32 C296 26 290 34 292 48 C293 60 294 74 298 80 C300 81 304 78 306 74 C307 70 307 78 310 80 C312 80 314 77 316 72 C318 70 319 76 319 80 C321 68 329 60 333 64 C335 68 335 76 337 80 C339 78 341 72 343 68 C342 64 352 60 356 64 C360 70 354 80 348 80 C342 80 342 70 350 66 C358 62 368 64 374 68",
      w: 6,
    },
    dot(308, 55),
    { d: "M40 104 C140 96 280 92 380 86 C394 84 396 93 382 96 C368 99 352 98 342 95", w: 3 },
  ],
};

/** Informal autograph: lighter, slanted, letters lifted apart, no closing stroke. */
const script: SignatureArt = {
  viewBox: "0 30 250 64",
  strokeWidth: 1.4,
  transform: "translate(16 0) skewX(-12)",
  strokes: cursiveWord("António Paulino", 10, 80),
};

/** Blueprint stamp: separated, angular stencil capitals with a dimension line. */
const monospace: SignatureArt = {
  viewBox: "0 30 260 74",
  strokeWidth: 1.6,
  strokes: stencil("A. PAULINO", 10),
};

/** Marker: thick strokes, a sweeping "A" and a broad looped "P". */
const brushed: SignatureArt = {
  viewBox: "0 0 380 120",
  strokeWidth: 3,
  transform: "rotate(-4 190 60)",
  strokes: [
    { d: "M14 96 C26 70 42 36 58 14 C60 42 64 72 74 96", w: 3 },
    { d: "M26 70 C46 58 74 58 98 66", w: 1.5 },
    ...cursiveWord("ntónio", 100, 92, 1, 1.5),
    { d: "M218 22 C216 50 212 80 204 108", w: 2 },
    { d: "M212 28 C244 8 278 22 266 46 C256 62 230 62 216 54", w: 2.5 },
    ...cursiveWord("aulino", 268, 92, 1, 1.5),
  ],
};

export const signatureArt: Record<SignatureVariant, SignatureArt> = { handwritten, script, monospace, brushed };

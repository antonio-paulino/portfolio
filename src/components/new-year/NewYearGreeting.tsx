"use client";

import type { CSSProperties } from "react";
import { DrawOnce } from "@/components/motion/DrawOnce";
import { cursiveWidth, cursiveWord } from "@/components/ui/signature/cursive";
import { format } from "@/i18n/format";
import { countdown } from "@/lib/new-year";
import { useNewYear } from "./useNewYear";

type NewYearGreetingProps = {
  timeZone: string;
  /** `until` (before the time left) and `happy`, each with `{year}`. */
  t: { until: string; happy: string };
};

/** Seconds: it starts once the signature is done, and takes this long. */
const WAIT = 1.6;
const DRAW = 1.6;

/**
 * Beside the hero's signature, like a signed card: the time left through 31 December, then
 * "Happy 2027" in the same handwriting through 1 January. Out of the flow, so nothing moves
 * to fit it.
 */
export function NewYearGreeting({ timeZone, t }: NewYearGreetingProps) {
  const newYear = useNewYear(timeZone);
  if (!newYear) return null;
  const { year, seconds } = newYear;

  if (seconds > 0) {
    return (
      <p className="new-year-countdown absolute bottom-0 left-0 text-left whitespace-nowrap">
        <span className="block font-mono text-xs text-ink-secondary">{format(t.until, { year })}</span>
        <span className="block text-[0.42em] leading-tight font-medium tracking-[-0.02em] text-ink-primary tabular-nums md:text-[0.32em]">
          {countdown(seconds)}
        </span>
      </p>
    );
  }
  return <Handwritten text={format(t.happy, { year })} />;
}

function Handwritten({ text }: { text: string }) {
  const strokes = cursiveWord(text, 4, 80);
  const width = cursiveWidth(text) + 8;
  const step = DRAW / strokes.length;
  return (
    <DrawOnce id="new-year" ms={(WAIT + DRAW) * 1000 + 200}>
      <svg
        role="img"
        aria-label={text}
        viewBox={`4 36 ${width} 62`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        // Never wider than what the signature (w-44 on phones) leaves free.
        style={{ "--units": width } as CSSProperties}
        className="signature-ink absolute -bottom-[0.1em] left-0 h-auto w-[min(calc(var(--units)*0.0175em),calc(100%-11.5rem))] overflow-visible md:w-[calc(var(--units)*0.0125em)]"
      >
        <g transform="translate(16 0) skewX(-12)">
          {strokes.map((stroke, i) => (
            <path
              key={stroke.d}
              d={stroke.d}
              pathLength={1}
              className="signature-stroke"
              style={{ "--sig-delay": `${(WAIT + i * step).toFixed(2)}s`, "--sig-duration": `${step.toFixed(2)}s` } as CSSProperties}
            />
          ))}
        </g>
      </svg>
    </DrawOnce>
  );
}

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { signatureArt, type SignatureVariant } from "@/components/ui/signature/art";

export { signatureVariants, type SignatureVariant } from "@/components/ui/signature/art";

type SignatureProps = {
  variant?: SignatureVariant;
  className?: string;
  /** Draw the strokes on in pen order when mounted (CSS only; skipped for reduced motion). */
  animated?: boolean;
  /** Total draw time in seconds. */
  duration?: number;
  /** Hide from assistive tech when the name is already on the page (e.g. under the hero title). */
  decorative?: boolean;
  /** Accessible name when not decorative, e.g. the dictionary's "Signature: {name}". */
  label?: string;
};

/**
 * Hand-drawn SVG signature of the owner's name, built from plain `<path>` strokes —
 * no fonts. Strokes use `currentColor` (default `text-accent-interactive`), with round
 * caps and joins; the SVG fills its container's width. Client-safe (used by the sandbox).
 */
export function Signature({ variant = "handwritten", className, animated = false, duration = 1.8, decorative = false, label = "Signature" }: SignatureProps) {
  const art = signatureArt[variant];
  const weights = art.strokes.map((stroke) => stroke.w ?? 1);
  const total = weights.reduce((sum, w) => sum + w, 0);
  const starts = weights.map((_, i) => weights.slice(0, i).reduce((sum, w) => sum + w, 0));

  return (
    <svg
      viewBox={art.viewBox}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
      fill="none"
      stroke="currentColor"
      strokeWidth={art.strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto w-full overflow-visible text-accent-interactive", className)}
    >
      <g transform={art.transform}>
        {art.strokes.map((stroke, i) => (
          <path
            key={i}
            d={stroke.d}
            pathLength={1}
            className={animated ? "signature-stroke" : undefined}
            style={
              animated
                ? ({
                    "--sig-delay": `${((starts[i] / total) * duration).toFixed(3)}s`,
                    "--sig-duration": `${Math.max((weights[i] / total) * duration, 0.08).toFixed(3)}s`,
                  } as CSSProperties)
                : undefined
            }
          />
        ))}
      </g>
    </svg>
  );
}

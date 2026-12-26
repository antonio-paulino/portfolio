import { signatureArt } from "@/components/ui/signature/art";

/** Literal colours for the OG card (Satori cannot read CSS variables): the dark theme's tokens. */
export const ogColor = {
  canvas: "#0D0F13",
  surface: "#171B22",
  line: "#2B313B",
  ink: "#F1F3F6",
  secondary: "#A4ADBA",
  accent: "#00529B",
  interactive: "#438FF5",
  /** The hero signature's ink on dark: mostly white with a touch of blue (`.signature-ink`). */
  signature: "#C3D0E6",
};

/** The `AP` monogram of `app/icon.svg`, drawn inline. */
export function OgMonogram({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill={ogColor.surface} stroke={ogColor.line} />
      <g fill="none" stroke={ogColor.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 22 L9.25 10 L13.5 22" />
        <path d="M6.6 17.6 H11.9" />
        <path d="M16.5 22 V10 H20 a3.5 3.5 0 0 1 0 7 H16.5" />
      </g>
      <circle cx="26.5" cy="21.5" r="1.6" fill={ogColor.interactive} />
    </svg>
  );
}

/** The hand-drawn `handwritten` signature (the hero's), as static strokes. */
export function OgSignature({ width }: { width: number }) {
  const art = signatureArt.handwritten;
  const [, , w, h] = art.viewBox.split(" ").map(Number);
  return (
    <svg width={width} height={Math.round((width * h) / w)} viewBox={art.viewBox} fill="none">
      <g
        stroke={ogColor.signature}
        strokeWidth={art.strokeWidth * 1.15}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={art.transform}
      >
        {art.strokes.map((stroke, i) => (
          <path key={i} d={stroke.d} />
        ))}
      </g>
    </svg>
  );
}

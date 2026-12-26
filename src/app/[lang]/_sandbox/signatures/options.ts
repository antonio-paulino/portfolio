import type { SignatureVariant } from "@/components/ui/Signature";

export const variantInfo: Record<SignatureVariant, { label: string; note: string }> = {
  handwritten: { label: "Handwritten", note: "Ink pen: wide looped A, P flowing into the name, fast hooked underline." },
  script: { label: "Script", note: "Informal autograph: light, slanted, letters lifted apart, no underline." },
  monospace: { label: "Monospace", note: "Blueprint stamp: separated stencil capitals, slightly uneven, dimension line." },
  brushed: { label: "Brushed", note: "Marker: 3-unit stroke, sweeping A and broad looped P." },
};

export const sizes = {
  small: "w-32",
  medium: "w-56",
  large: "w-80",
} as const;

export const colors = {
  white: "text-ink-primary",
  blue: "text-accent-interactive",
  muted: "text-accent-interactive/40",
} as const;

export type Size = keyof typeof sizes;
export type Color = keyof typeof colors;

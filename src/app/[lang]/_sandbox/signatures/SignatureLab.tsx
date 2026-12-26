"use client";

import { useState } from "react";
import PlayArrow from "@mui/icons-material/PlayArrow";
import { Signature, signatureVariants, type SignatureVariant } from "@/components/ui/Signature";
import { cn } from "@/lib/utils";
import { colors, sizes, variantInfo, type Color, type Size } from "./options";
import { VariantCard } from "./VariantCard";

const chip = "rounded-full border px-3 py-1 font-mono text-xs transition-colors";
const chipState = (on: boolean) =>
  on ? "border-accent-interactive/40 bg-accent-primary/30 text-ink-primary" : "border-line text-ink-secondary hover:text-ink-primary";

function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-[11px] tracking-wider text-ink-secondary/70 uppercase">{label}</span>
      {options.map((option) => (
        <button key={option} type="button" role="radio" aria-checked={option === value} onClick={() => onChange(option)} className={cn(chip, chipState(option === value))}>
          {option}
        </button>
      ))}
    </div>
  );
}

/** Interactive part of the sandbox: controls, an in-context preview and the four cards. */
export function SignatureLab({ heading }: { heading: string }) {
  const [variant, setVariant] = useState<SignatureVariant>("handwritten");
  const [size, setSize] = useState<Size>("medium");
  const [color, setColor] = useState<Color>("blue");
  const [run, setRun] = useState(0);

  const select = (next: SignatureVariant) => {
    setVariant(next);
    setRun((n) => n + 1);
  };

  return (
    <div className="mx-auto mt-12 max-w-3xl space-y-12">
      {/* Controls */}
      <div className="space-y-3">
        <Segmented label="Variant" options={signatureVariants} value={variant} onChange={select} />
        <Segmented label="Size" options={Object.keys(sizes) as Size[]} value={size} onChange={setSize} />
        <Segmented label="Colour" options={Object.keys(colors) as Color[]} value={color} onChange={setColor} />
      </div>

      {/* In-context preview: the hero heading with the signature under it. */}
      <section aria-label="Preview" className="rounded-2xl border border-line px-6 py-12">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          <p className="text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">{heading}</p>
          <div key={`${variant}-${run}`} className="mt-4 self-end">
            <Signature variant={variant} animated className={cn(sizes[size], colors[color])} />
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between gap-4">
          <code className="font-mono text-xs text-ink-secondary">{`<Signature variant="${variant}" />`}</code>
          <button type="button" onClick={() => setRun((n) => n + 1)} className={cn(chip, "inline-flex items-center gap-1", chipState(false))}>
            <PlayArrow sx={{ fontSize: 14 }} aria-hidden="true" />
            Replay
          </button>
        </div>
      </section>

      <p className="font-mono text-xs text-ink-secondary">
        <span className="text-ink-secondary/70">import</span> {"{ Signature }"} <span className="text-ink-secondary/70">from</span>{" "}
        &quot;@/components/ui/Signature&quot;;
      </p>

      <ul className="grid gap-4 sm:grid-cols-2">
        {signatureVariants.map((v) => (
          <li key={v}>
            <VariantCard variant={v} {...variantInfo[v]} selected={v === variant} colorClass={colors[color]} onSelect={() => select(v)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

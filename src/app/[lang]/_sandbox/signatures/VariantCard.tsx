"use client";

import { useState } from "react";
import { Signature, type SignatureVariant } from "@/components/ui/Signature";
import { cn } from "@/lib/utils";

type VariantCardProps = {
  variant: SignatureVariant;
  label: string;
  note: string;
  selected: boolean;
  colorClass: string;
  onSelect: () => void;
};

/** One option on a #141F32 surface. Hover (or focus) redraws it; click selects it for the preview. */
export function VariantCard({ variant, label, note, selected, colorClass, onSelect }: VariantCardProps) {
  const [run, setRun] = useState(0);
  const replay = () => setRun((n) => n + 1);

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      onMouseEnter={replay}
      onFocus={replay}
      className={cn(
        "flex h-full w-full flex-col rounded-2xl border bg-surface p-5 text-left transition-colors",
        selected ? "border-accent-interactive/50" : "border-line hover:border-line-strong",
      )}
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-xs tracking-wider text-ink-secondary uppercase">{label}</span>
        {selected && <span className="font-mono text-[11px] text-accent-interactive">selected</span>}
      </span>
      <span className="flex min-h-32 flex-1 items-center justify-center py-6">
        <span key={run} className="block w-full max-w-[16rem]">
          <Signature variant={variant} animated={run > 0} className={colorClass} />
        </span>
      </span>
      <span className="text-sm leading-snug text-ink-secondary">{note}</span>
      <code className="mt-3 font-mono text-[11px] text-accent-interactive">{`<Signature variant="${variant}" />`}</code>
    </button>
  );
}

import { cn } from "@/lib/utils";

/** Monospace `Draft` marker (`label` from the dictionary). Drafts only render in `npm run dev`, so this never ships to readers. */
export function DraftBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full border border-line-strong px-2 py-0.5 font-mono text-label tracking-wider text-ink-secondary uppercase",
        className,
      )}
    >
      {label}
    </span>
  );
}

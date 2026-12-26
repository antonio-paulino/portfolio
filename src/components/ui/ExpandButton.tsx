"use client";

import OpenInFull from "@mui/icons-material/OpenInFull";
import { cn } from "@/lib/utils";

/** Discreet top-right "expand" control for a framed image or diagram. */
export function ExpandButton({ onClick, label, className }: { onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      className={cn(
        "press absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-canvas/90 text-ink-secondary transition",
        "hover:border-accent-interactive/40 hover:text-ink-primary md:opacity-0 md:group-hover/zoom:opacity-100 md:focus-visible:opacity-100",
        className,
      )}
    >
      <OpenInFull aria-hidden="true" sx={{ fontSize: 15 }} />
    </button>
  );
}

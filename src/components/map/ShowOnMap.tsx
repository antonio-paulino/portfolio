"use client";

import type { ReactNode } from "react";
import { showOnMap } from "@/lib/map-events";
import { cn } from "@/lib/utils";

type ShowOnMapProps = { id: string; label: string; className?: string; children: ReactNode };

/** A point name that opens the map on it (loading the map first if it is not shown yet). */
export function ShowOnMap({ id, label, className, children }: ShowOnMapProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => showOnMap(id)}
      className={cn(
        "cursor-pointer rounded-sm text-left underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent-interactive hover:decoration-accent-interactive",
        className,
      )}
    >
      {children}
    </button>
  );
}

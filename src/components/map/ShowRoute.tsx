"use client";

import { textLinkStyles } from "@/components/ui/TextLink";
import { showRoute } from "@/lib/map-events";
import { cn } from "@/lib/utils";

/** Scrolls to the map and draws a trip's route on it. */
export function ShowRoute({ id, label, name }: { id: string; label: string; name: string }) {
  return (
    <button type="button" aria-label={name} onClick={() => showRoute(id)} className={cn(textLinkStyles.text, "mt-2 cursor-pointer")}>
      {label}
    </button>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { newYearAt, type NewYear } from "@/lib/new-year";
import { everySecond } from "@/lib/ticker";

const onServer = () => null;

/** `newYearAt()` for right now, kept up to date. `null` on the server: the pages are prerendered. */
export function useNewYear(timeZone: string): NewYear | null {
  // Two plain numbers, since a snapshot must be the same value until something changes.
  const year = useSyncExternalStore(everySecond, () => newYearAt(new Date(), timeZone)?.year ?? null, onServer);
  const seconds = useSyncExternalStore(everySecond, () => newYearAt(new Date(), timeZone)?.seconds ?? null, onServer);
  return year === null || seconds === null ? null : { year, seconds };
}

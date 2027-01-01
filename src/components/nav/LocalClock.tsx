"use client";

import { useSyncExternalStore } from "react";
import { useNewYear } from "@/components/new-year/useNewYear";
import { format } from "@/i18n/format";
import { countdown } from "@/lib/new-year";
import { everySecond } from "@/lib/ticker";

const formatters = new Map<string, Intl.DateTimeFormat>();

/** One formatter per IANA time zone, shared by every clock. */
function formatterFor(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** No time on the server / in the prerendered shell — avoids a hydration mismatch. */
const getServerSnapshot = () => null;

type LocalClockProps = {
  /** IANA time zone from `content/profile.yaml` (`timeZone`). */
  timeZone: string;
  /** Accessible label with a `{time}` placeholder, e.g. "Local time in Portugal: {time}". */
  label: string;
  className?: string;
};

/**
 * Live local time (`HH:mm:ss`) in the owner's time zone. `<time>` has no role, so ARIA
 * forbids `aria-label` on it: screen readers get the full sentence as visually hidden
 * text, and the bare digits are hidden from them. Not a live region, so it never chatters.
 * In the last minute of the year the digits count down to midnight instead.
 */
export function LocalClock({ timeZone, label, className }: LocalClockProps) {
  const time = useSyncExternalStore(everySecond, () => formatterFor(timeZone).format(Date.now()), getServerSnapshot);
  const secondsLeft = useNewYear(timeZone)?.seconds;
  const digits = secondsLeft && secondsLeft <= 60 ? countdown(secondsLeft) : time;
  return (
    <time className={className} suppressHydrationWarning>
      {time && <span className="sr-only">{format(label, { time })}</span>}
      {/* The zeros, never seen, hold the room of any time, so the bar is the same size before the first one. */}
      <span aria-hidden="true" className="grid tabular-nums *:col-start-1 *:row-start-1">
        <span className="invisible">00:00:00</span>
        {digits && <span className="transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none">{digits}</span>}
      </span>
    </time>
  );
}

export type NewYear = {
  /** The year that starts. */
  year: number;
  /** Seconds left through 31 December (86400–1); 0 through 1 January. */
  seconds: number;
};

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    const two = "2-digit";
    formatter = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: two, day: two, hour: two, minute: two, second: two, hourCycle: "h23" });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** The New Year moment in `timeZone`: 31 December and 1 January, else `null`. */
export function newYearAt(now: Date, timeZone: string): NewYear | null {
  // Asked every second: skip the formatting on any day that is neither, in every time zone.
  const month = now.getUTCMonth();
  const day = now.getUTCDate();
  if (!(month === 11 && day >= 30) && !(month === 0 && day <= 2)) return null;

  const parts = Object.fromEntries(formatterFor(timeZone).formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  if (parts.month === 1 && parts.day === 1) return { year: parts.year, seconds: 0 };
  if (parts.month === 12 && parts.day === 31) {
    return { year: parts.year + 1, seconds: 86400 - parts.hour * 3600 - parts.minute * 60 - parts.second };
  }
  return null;
}

/** `4353` → `01:12:33`. */
export function countdown(seconds: number): string {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

import { s } from "velite";

/** A month (`2025-11`) or, when the month is not known, a year (`2024`). */
export const periodPattern = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

/** A month or a year from YAML, kept as text. YAML reads a bare year as a number, so both forms are accepted. */
export const period = s.union([
  s.number().int().min(1000).max(9999).transform(String),
  s.string().regex(periodPattern, "Expected a month (2025-11) or a year (2024)"),
]);

/** The end of a CV entry: a month, a year, or `present` while it is ongoing. */
export const periodEnd = s.union([s.literal("present"), period]);

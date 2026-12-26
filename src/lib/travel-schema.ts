import { s } from "velite";
import { period } from "./period-schema";
import { l10n } from "./profile-schema";

/** A place id: lowercase letters, digits and hyphens (`sofia`, `plitvice-lakes`). */
const placeId = s.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Expected a lowercase id such as sofia");

/**
 * One place in `content/travel/places.yaml`: a city, town or spot the owner has been to.
 * Trips refer to it by id; the coordinates place it on the map.
 */
export const placeSchema = s.object({
  id: placeId,
  /** One name for both languages (`Paris`) or one per language (`{ en: Munich, pt: Munique }`). */
  name: s.union([s.string().min(1).max(60).transform((name) => ({ en: name, pt: name })), l10n(s.string().min(1).max(60))]),
  /** ISO 3166-1 alpha-2 code (`BG`, `HR`); the page shows the country's name in each language. */
  country: s.string().regex(/^[A-Z]{2}$/, "Expected a two-letter country code such as PT"),
  lat: s.number().min(-90).max(90),
  lon: s.number().min(-180).max(180),
});

/** The first day of a month or year, as an ISO date (the sort key). */
const firstDay = (value: string) => (value.length === 4 ? `${value}-01-01` : `${value}-01`) + "T00:00:00.000Z";

/**
 * One trip in `content/travel/trips.yaml`. Read it only through `getTrips()`
 * (`src/lib/travel.ts`). `places` are ids from places.yaml, in the order visited.
 * Days are not logged: `start` (and the optional `end`, for a trip over several months
 * or years) is a month or a year, both in the same form. They become the first day of
 * that month or year; `precision` says which.
 */
export const tripSchema = s
  .object({
    start: period,
    end: period.optional(),
    places: s.array(placeId).min(1),
    /** A name for the trip ("Interrail"); without one, the row shows the places. */
    title: l10n(s.string().min(1).max(80)).optional(),
    note: l10n(s.string().min(1).max(280)).optional(),
  })
  .refine((trip) => !trip.end || trip.end.length === trip.start.length, {
    message: "start and end must both be months (2025-07) or both be years (2024)",
    path: ["end"],
  })
  .refine((trip) => !trip.end || trip.end >= trip.start, { message: "end is before start", path: ["end"] })
  .transform(({ start, end, ...trip }) => ({
    ...trip,
    start: firstDay(start),
    end: end && end !== start ? firstDay(end) : undefined,
    precision: start.length === 4 ? ("year" as const) : ("month" as const),
  }));

import { places, trips, type Place as RawPlace, type Trip } from "@content";
import type { Locale } from "@/i18n/locales";

export type { Trip };

/** A place with its name in one language. */
export type Place = Omit<RawPlace, "name"> & { name: string };

/** Every logged trip from `content/travel/trips.yaml`, newest first. */
export function getTrips(): Trip[] {
  return sortTrips(trips);
}

/** Every place from `content/travel/places.yaml`, named in one language (ids are unique: checked at build time). */
export function getPlaces(locale: Locale): Place[] {
  return places.map((place) => ({ ...place, name: place.name[locale] }));
}

/** Identifies a trip on the page (the build has no ids for them). */
export const tripId = (trip: Trip) => `${trip.start.slice(0, 7)}-${trip.places.join("-")}`;

/** Whether a trip went from one place to another, so it can be drawn as a route. */
export const hasRoute = (trip: Trip) => new Set(trip.places).size > 1;

export function sortTrips(list: readonly Trip[]): Trip[] {
  return list.toSorted((a, b) => b.start.localeCompare(a.start));
}

export type PlaceVisits = { place: Place; count: number; first?: Trip; last?: Trip; years: string[] };

/**
 * Every place with the trips that went there (how many, the first and the latest, and the
 * years they started, oldest first; a place listed twice in one trip counts once): visited places first (most first),
 * then places with no logged trip, each group by name.
 */
export function visitsByPlace(list: readonly Trip[], placeList: readonly Place[]): PlaceVisits[] {
  const seen = new Map<string, { count: number; first: Trip; last: Trip; years: string[] }>();
  for (const trip of list) {
    const year = trip.start.slice(0, 4);
    for (const id of new Set(trip.places)) {
      const entry = seen.get(id);
      if (!entry) seen.set(id, { count: 1, first: trip, last: trip, years: [year] });
      else {
        entry.count++;
        if (!entry.years.includes(year)) entry.years = [...entry.years, year].sort();
        if (trip.start < entry.first.start) entry.first = trip;
        if (trip.start > entry.last.start) entry.last = trip;
      }
    }
  }
  return placeList
    .map((place) => ({ place, count: 0, years: [], ...seen.get(place.id) }))
    .sort((a, b) => b.count - a.count || a.place.name.localeCompare(b.place.name));
}

/** Trips grouped by the year they started, keeping the order they come in (newest first). */
export function groupByYear(list: readonly Trip[]): { year: string; trips: Trip[] }[] {
  const groups = new Map<string, Trip[]>();
  for (const trip of list) {
    const year = trip.start.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), trip]);
  }
  return [...groups].map(([year, items]) => ({ year, trips: items }));
}

/**
 * Every country with a place in `placeList`, and how many trips went there (a trip to
 * several places in one country counts once): most trips first. Ties keep the order of
 * `placeList`; the page sorts them by name in its language.
 */
export function tripsByCountry(list: readonly Trip[], placeList: readonly Place[]): { country: string; count: number }[] {
  const countryOf = new Map(placeList.map((place) => [place.id, place.country]));
  const counts = new Map(placeList.map((place) => [place.country, 0]));
  for (const trip of list) {
    for (const country of new Set(trip.places.map((id) => countryOf.get(id)))) {
      if (country) counts.set(country, (counts.get(country) ?? 0) + 1);
    }
  }
  return [...counts].map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count);
}

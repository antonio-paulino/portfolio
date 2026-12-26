// Strings of the travel page (`/travel`), kept apart so en.ts stays short.

export const travel = {
  places: {
    heading: "Places",
    /** Both values are counts with their word: "12 places in 5 countries". */
    summary: "{places} in {countries}",
    empty: "No places logged yet.",
    /** A place in places.yaml that no logged trip goes to. */
    visited: "Visited",
  },
  mapLabel: "Map of the places I've travelled to",
  trips: {
    heading: "Travel log",
    empty: "No trips logged yet.",
    /** "8 trips since 2019". */
    summary: "{trips} since {year}",
  },
  plural: {
    trip: { one: "trip", other: "trips" },
    place: { one: "place", other: "places" },
    country: { one: "country", other: "countries" },
  },
};

import { describe, expect, it } from "vitest";
import { placeSchema, tripSchema } from "@/lib/travel-schema";
import { groupByYear, hasRoute, sortTrips, tripsByCountry, visitsByPlace, type Place, type Trip } from "@/lib/travel";
import { periodInYear } from "@/lib/utils";

const place = (id: string, name: string, country = "BG"): Place => ({ ...placeSchema.parse({ id, name, country, lat: 42.7, lon: 23.3 }), name });
const trip = (start: string | number, places: string[], end?: string): Trip => tripSchema.parse({ start, end, places }) as Trip;

describe("travel schema", () => {
  it("needs at least one place and a two-letter country", () => {
    expect(tripSchema.safeParse({ start: "2025-07", places: [] }).success).toBe(false);
    expect(placeSchema.safeParse({ id: "sofia", name: "Sofia", country: "Bulgaria", lat: 0, lon: 0 }).success).toBe(false);
    expect(tripSchema.safeParse({ start: "2025-07", places: ["sofia"], title: { en: "Only English" } }).success).toBe(false);
  });

  it("names a place once for both languages, or once in each", () => {
    const at = { id: "munich", country: "DE", lat: 48.1, lon: 11.6 };
    expect(placeSchema.parse({ ...at, name: "Paris" }).name).toEqual({ en: "Paris", pt: "Paris" });
    expect(placeSchema.parse({ ...at, name: { en: "Munich", pt: "Munique" } }).name.pt).toBe("Munique");
    expect(placeSchema.safeParse({ ...at, name: { en: "Munich" } }).success).toBe(false);
  });

  it("takes a month or a year, never a day", () => {
    expect(tripSchema.parse({ start: "2025-11", places: ["palermo"] })).toMatchObject({ start: "2025-11-01T00:00:00.000Z", precision: "month" });
    // YAML reads `start: 2024` as a number; a quoted year works too.
    expect(tripSchema.parse({ start: 2024, places: ["palermo"] })).toMatchObject({ start: "2024-01-01T00:00:00.000Z", precision: "year" });
    expect(tripSchema.parse({ start: "2024", places: ["palermo"] }).precision).toBe("year");
    expect(tripSchema.safeParse({ start: "2025-07-10", places: ["sofia"] }).success).toBe(false);
    expect(tripSchema.safeParse({ start: "2025-13", places: ["sofia"] }).success).toBe(false);
  });

  it("takes an end in the same form, not before the start", () => {
    expect(tripSchema.parse({ start: "2025-07", end: "2025-08", places: ["sofia"] }).end).toBe("2025-08-01T00:00:00.000Z");
    expect(tripSchema.parse({ start: "2025-07", end: "2025-07", places: ["sofia"] }).end).toBeUndefined();
    expect(tripSchema.safeParse({ start: "2025-07", end: 2026, places: ["sofia"] }).success).toBe(false);
    expect(tripSchema.safeParse({ start: "2025-07", end: "2025-06", places: ["sofia"] }).success).toBe(false);
  });
});

describe("travel helpers", () => {
  const trips = sortTrips([
    trip("2023-04", ["sofia"]),
    trip("2025-07", ["sofia", "plovdiv", "sofia"], "2025-08"),
    trip(2025, ["split"]),
  ]);

  it("counts each place once per trip, with its first and latest trip", () => {
    const visits = visitsByPlace(trips, [place("split", "Split", "HR"), place("plovdiv", "Plovdiv"), place("sofia", "Sofia"), place("varna", "Varna")]);
    expect(visits.map((visit) => [visit.place.id, visit.count])).toEqual([
      ["sofia", 2],
      ["plovdiv", 1],
      ["split", 1],
      ["varna", 0],
    ]);
    expect(visits[0].first?.start.slice(0, 7)).toBe("2023-04");
    expect(visits[0].last?.start.slice(0, 7)).toBe("2025-07");
    expect(visits.map((visit) => visit.years)).toEqual([["2023", "2025"], ["2025"], ["2025"], []]);
  });

  it("draws a route only between different places", () => {
    expect(hasRoute(trip("2023-04", ["sofia"]))).toBe(false);
    expect(hasRoute(trip("2023-04", ["sofia", "sofia"]))).toBe(false);
    expect(hasRoute(trip("2023-04", ["sofia", "plovdiv"]))).toBe(true);
  });

  it("groups trips by the year they started, newest first", () => {
    expect(groupByYear(trips).map(({ year, trips: items }) => [year, items.length])).toEqual([
      ["2025", 2],
      ["2023", 1],
    ]);
  });

});

describe("periodInYear", () => {
  it("leaves out the year, unless the trip ends in another one", () => {
    expect(periodInYear("2024-11-01T00:00:00.000Z", undefined, "month", "pt")).toBe("novembro");
    expect(periodInYear("2025-07-01T00:00:00.000Z", "2025-08-01T00:00:00.000Z", "month", "en")).toMatch(/^July\s–\sAugust$/);
    expect(periodInYear("2024-12-01T00:00:00.000Z", "2025-01-01T00:00:00.000Z", "month", "en")).toMatch(/2024.*2025/);
    expect(periodInYear("2016-01-01T00:00:00.000Z", undefined, "year", "en")).toBeUndefined();
  });
});

describe("tripsByCountry", () => {
  const places = [place("sofia", "Sofia"), place("plovdiv", "Plovdiv"), place("zagreb", "Zagreb", "HR"), place("roma", "Roma", "IT")];

  it("counts a trip once per country, most trips first, and keeps countries without trips", () => {
    const trips = [trip("2023-04", ["sofia", "plovdiv"]), trip("2024-05", ["sofia", "zagreb"])];
    expect(tripsByCountry(trips, places)).toEqual([
      { country: "BG", count: 2 },
      { country: "HR", count: 1 },
      { country: "IT", count: 0 },
    ]);
  });
});

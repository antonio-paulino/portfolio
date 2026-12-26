import { describe, expect, it } from "vitest";
import { isSnowSeason, makeFlakes } from "@/lib/snow";

describe("isSnowSeason", () => {
  it("runs from 1 December to 6 January", () => {
    expect(isSnowSeason(new Date(2026, 10, 30))).toBe(false);
    expect(isSnowSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isSnowSeason(new Date(2026, 11, 31))).toBe(true);
    expect(isSnowSeason(new Date(2027, 0, 6, 23, 59))).toBe(true);
    expect(isSnowSeason(new Date(2027, 0, 7))).toBe(false);
  });
});

describe("makeFlakes", () => {
  it("gives the same flakes every time, each in its own column and already falling", () => {
    const flakes = makeFlakes(44);
    expect(flakes).toEqual(makeFlakes(44));
    expect(new Set(flakes.map((flake) => flake.left)).size).toBe(44);
    expect(flakes.every((flake) => flake.start >= 0 && flake.start < flake.fall)).toBe(true);
  });
});

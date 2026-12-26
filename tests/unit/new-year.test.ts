import { describe, expect, it } from "vitest";
import { countdown, newYearAt } from "@/lib/new-year";

const lisbon = (iso: string) => newYearAt(new Date(iso), "Europe/Lisbon");

describe("newYearAt", () => {
  it("counts down through 31 December", () => {
    expect(lisbon("2026-12-30T23:59:59Z")).toBeNull();
    expect(lisbon("2026-12-31T00:00:00Z")).toEqual({ year: 2027, seconds: 86400 });
    expect(lisbon("2026-12-31T23:59:00Z")).toEqual({ year: 2027, seconds: 60 });
    expect(lisbon("2026-12-31T23:59:59Z")).toEqual({ year: 2027, seconds: 1 });
  });

  it("lasts through 1 January and no longer", () => {
    expect(lisbon("2027-01-01T00:00:00Z")).toEqual({ year: 2027, seconds: 0 });
    expect(lisbon("2027-01-01T23:59:59Z")).toEqual({ year: 2027, seconds: 0 });
    expect(lisbon("2027-01-02T00:00:00Z")).toBeNull();
    expect(lisbon("2027-07-01T12:00:00Z")).toBeNull();
  });

  it("follows the time zone, not UTC", () => {
    expect(newYearAt(new Date("2026-12-31T22:59:50Z"), "Europe/Madrid")).toEqual({ year: 2027, seconds: 10 });
    expect(newYearAt(new Date("2027-01-01T02:00:00Z"), "America/New_York")).toEqual({ year: 2027, seconds: 10800 });
  });

  it("writes the time left as a clock", () => {
    expect(countdown(86400)).toBe("24:00:00");
    expect(countdown(4353)).toBe("01:12:33");
    expect(countdown(9)).toBe("00:00:09");
  });
});

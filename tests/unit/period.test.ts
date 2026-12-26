import { describe, expect, it } from "vitest";
import { byRecency, endsAfterStart, formatSpan } from "@/lib/period";
import { period, periodEnd } from "@/lib/period-schema";

describe("period", () => {
  it("takes a month or a year, from text or a YAML number", () => {
    expect(period.parse("2022-09")).toBe("2022-09");
    expect(period.parse(2023)).toBe("2023");
    expect(period.safeParse("2022-09-01").success).toBe(false);
    expect(period.safeParse("2022-13").success).toBe(false);
    expect(periodEnd.parse("present")).toBe("present");
  });

  it("rejects an end before the start", () => {
    expect(endsAfterStart({ start: "2022-09", end: "2026-07" })).toBe(true);
    expect(endsAfterStart({ start: "2023", end: "present" })).toBe(true);
    expect(endsAfterStart({ start: "2026-05" })).toBe(true);
    expect(endsAfterStart({ start: "2025", end: "2023" })).toBe(false);
  });
});

describe("formatSpan", () => {
  it("writes spans in years, a single month in full, and the word for present", () => {
    expect(formatSpan({ start: "2022-09", end: "2026-07" }, "Present", "en")).toBe("2022 – 2026");
    expect(formatSpan({ start: "2023", end: "present" }, "Atual", "pt")).toBe("2023 – Atual");
    expect(formatSpan({ start: "2026-05" }, "Present", "en")).toBe("May 2026");
    expect(formatSpan({ start: "2026-05" }, "Atual", "pt")).toBe("maio de 2026");
    expect(formatSpan({ start: "2025-02", end: "2025-06" }, "Present", "en")).toBe("2025");
    expect(formatSpan({ start: "2024", end: "2024" }, "Present", "en")).toBe("2024");
  });
});

describe("byRecency", () => {
  it("puts the latest start first, then the one that lasts longer", () => {
    const entries = [
      { start: "2023", end: "2025" },
      { start: "2026-05" },
      { start: "2023", end: "present" },
      { start: "2022-09", end: "2026-07" },
      { start: "2027" },
    ];
    expect(entries.toSorted(byRecency).map(({ start, end }) => `${start}–${end ?? ""}`)).toEqual([
      "2027–",
      "2026-05–",
      "2023–present",
      "2023–2025",
      "2022-09–2026-07",
    ]);
  });
});

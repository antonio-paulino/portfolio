import { describe, expect, it } from "vitest";
import { parseInline, toPlainText } from "@/lib/inline-markdown";

describe("parseInline", () => {
  it("splits code, strong and em out of plain text", () => {
    expect(parseInline("Built with `Kotlin`, **fast** and *small*.")).toEqual([
      { type: "text", value: "Built with " },
      { type: "code", value: "Kotlin" },
      { type: "text", value: ", " },
      { type: "strong", value: "fast" },
      { type: "text", value: " and " },
      { type: "em", value: "small" },
      { type: "text", value: "." },
    ]);
  });

  it("accepts _underscore_ emphasis but not inside identifiers", () => {
    expect(parseInline("an _emphasis_ here")).toContainEqual({ type: "em", value: "emphasis" });
    expect(parseInline("snake_case_name")).toEqual([{ type: "text", value: "snake_case_name" }]);
  });

  it("leaves unmatched markers as text", () => {
    expect(parseInline("a * b ` c")).toEqual([{ type: "text", value: "a * b ` c" }]);
  });

  it("returns an empty list for an empty string", () => {
    expect(parseInline("")).toEqual([]);
  });
});

describe("toPlainText", () => {
  it("drops the markers and keeps the words", () => {
    expect(toPlainText(parseInline("Uses `gRPC` and **Redis**"))).toBe("Uses gRPC and Redis");
  });
});

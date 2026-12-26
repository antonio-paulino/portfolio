import { describe, expect, it } from "vitest";
import { parseCspReports } from "@/lib/csp-report";

describe("parseCspReports", () => {
  it("reads a report-uri body (kebab-case), keeping only the page's path", () => {
    const body = {
      "csp-report": {
        "document-uri": "https://example.com/en/blog/post?email=someone%40mail.com",
        "effective-directive": "script-src-elem",
        "blocked-uri": "https://evil.example/x.js",
        "source-file": "https://example.com/_next/static/chunks/a.js",
        "line-number": 12,
      },
    };
    expect(parseCspReports(body)).toEqual([
      {
        directive: "script-src-elem",
        blocked: "https://evil.example/x.js",
        page: "/en/blog/post",
        source: "https://example.com/_next/static/chunks/a.js:12",
      },
    ]);
  });

  it("reads Reporting API batches (camelCase) and skips other report types", () => {
    const batch = [
      { type: "csp-violation", body: { documentURL: "https://example.com/pt", effectiveDirective: "script-src-attr", blockedURL: "inline" } },
      { type: "deprecation", body: { id: "x" } },
    ];
    expect(parseCspReports(batch)).toEqual([{ directive: "script-src-attr", blocked: "inline", page: "/pt", source: "" }]);
  });

  it("caps field length and the number of reports, and ignores junk", () => {
    const long = "x".repeat(5000);
    const batch = Array.from({ length: 50 }, () => ({ type: "csp-violation", body: { blockedURL: long } }));
    const parsed = parseCspReports(batch);
    expect(parsed).toHaveLength(10);
    expect(parsed[0]?.blocked).toHaveLength(200);
    expect(parseCspReports("nope")).toEqual([]);
    expect(parseCspReports({ "csp-report": null })).toEqual([]);
    expect(parseCspReports([null, 1, { type: "csp-violation" }])).toEqual([]);
  });
});

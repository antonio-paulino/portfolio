import { describe, expect, it } from "vitest";
import { glassMap } from "@/lib/glass-map";

const decode = (uri: string) => decodeURIComponent(uri.replace("data:image/svg+xml,", ""));

describe("glassMap", () => {
  it("is an SVG of the exact size", () => {
    expect(decode(glassMap(300, 50, 25))).toMatch(/^<svg [^>]*width="300" height="50">/);
  });

  it("leaves the middle flat and never asks for a negative radius", () => {
    const svg = decode(glassMap(300, 50, 4));
    expect(svg).toContain('<rect x="12" y="12" width="276" height="26" rx="0" fill="rgb(128,128,0)"');
  });
});

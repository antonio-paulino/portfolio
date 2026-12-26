import { describe, expect, it } from "vitest";
import { coastline, graticule, plotPoints, plotSize } from "@/lib/plot-map";
import { plotRoute } from "@/lib/plot-route";
import { shares } from "@/lib/route-pace";

const point = (id: string, lon: number, lat: number, count = 1) => ({ id, name: id, lon, lat, count });

describe("plotPoints", () => {
  it("keeps every place inside the drawing, north up and west left", () => {
    const dots = plotPoints([point("Lisboa", -9.1, 38.7), point("Sofia", 23.3, 42.7), point("Berlin", 13.4, 52.5)]);
    const at = Object.fromEntries(dots.map((dot) => [dot.id, dot]));
    for (const { x, y } of dots) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(plotSize.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(plotSize.height);
    }
    expect(at.Lisboa.x).toBeLessThan(at.Sofia.x);
    expect(at.Berlin.y).toBeLessThan(at.Sofia.y);
  });

  it("stays centred on Europe, whichever places there are", () => {
    const [alone] = plotPoints([point("Madrid", -3.7, 40.4)]);
    const together = plotPoints([point("Madrid", -3.7, 40.4), point("Sofia", 23.3, 42.7)]);
    expect(together.find(({ id }) => id === "Madrid")).toMatchObject({ x: alone.x, y: alone.y });
    expect(plotPoints([point("middle", 10, 50)])[0].x).toBe(600);
  });

  it("grows a dot with its visits and marks a place without any", () => {
    const dots = plotPoints([point("a", 0, 40, 3), point("b", 20, 45, 1), point("c", 10, 50, 0)]);
    expect(dots.map(({ id, visited }) => [id, visited])).toEqual([["a", true], ["b", true], ["c", false]]);
    expect(dots[0].r).toBeGreaterThan(dots[1].r);
  });

  it("copes with one place, none, and places too close to label twice on one side", () => {
    expect(plotPoints([])).toEqual([]);
    const [first, second] = plotPoints([point("first", 5, 45, 2), point("second", 5.1, 45)]);
    expect(first.label).toBeDefined();
    expect(second.label?.anchor).not.toBe(first.label?.anchor);
  });

  it("draws the grid and the coast as paths with real numbers", () => {
    for (const path of [graticule(), coastline()]) {
      expect(path).toMatch(/^M/);
      expect(path).not.toMatch(/NaN|undefined/);
    }
  });
});

describe("plotRoute", () => {
  const stops = plotPoints([point("Roma", 12.5, 41.9), point("Firenze", 11.26, 43.77)]);

  it("comes closer to a short trip than to a long one, never past its limit", () => {
    const long = plotRoute(plotPoints([point("Lisboa", -9.1, 38.7), point("Sofia", 23.3, 42.7)]), "wide").view.k;
    const short = plotRoute(stops, "wide").view.k;
    expect(long).toBeGreaterThanOrEqual(1);
    expect(short).toBeGreaterThan(long);
    expect(short).toBeLessThanOrEqual(4.5);
  });

  it("keeps every stop in the part of the drawing a phone shows, and names it", () => {
    const { view, labels } = plotRoute(stops, "narrow");
    for (const { x, y } of stops) {
      expect(Math.abs((x - view.x) * view.k)).toBeLessThan(353);
      expect(Math.abs((y - view.y) * view.k)).toBeLessThan(260);
    }
    expect(labels.every(Boolean)).toBe(true);
  });
});

describe("shares", () => {
  it("says how far along the line each stop is", () => {
    expect(shares([{ x: 0, y: 0 }, { x: 3, y: 4 }, { x: 3, y: 9 }])).toEqual([0, 0.5, 1]);
    expect(shares([{ x: 1, y: 1 }, { x: 1, y: 1 }])).toEqual([0, 0]);
  });
});

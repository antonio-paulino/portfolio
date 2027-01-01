import { describe, expect, it } from "vitest";
import { followScroll, type ScrollIntent } from "@/lib/scroll-intent";

const END = 3000;
const follow = (positions: number[], from: ScrollIntent = { y: 0, run: 0, visible: false }) =>
  positions.reduce((state, y) => followScroll(state, y, END), from).visible;

describe("followScroll", () => {
  it("stays hidden while going down", () => {
    expect(follow([300, 900, 1500])).toBe(false);
  });

  it("shows going up, even slowly, and hides going down again", () => {
    const slow = Array.from({ length: 15 }, (_, i) => 1500 - i * 2);
    expect(follow([1500, ...slow])).toBe(true);
    expect(follow([1500, 1400])).toBe(true);
    expect(follow([1500, 1400, 1420])).toBe(false);
  });

  it("stays while the page is still, and ignores a resting finger", () => {
    expect(follow([1500, 1400, 1402, 1400])).toBe(true);
    expect(follow([1500, 1498, 1500, 1498])).toBe(false);
  });

  it("hides near the top", () => {
    expect(follow([1500, 900, 380])).toBe(false);
  });

  it("ignores the bounce at the end of the page", () => {
    expect(follow([2900, 3000, 3090, 3040, 3000])).toBe(false);
  });
});

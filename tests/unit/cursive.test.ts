import { describe, expect, it } from "vitest";
import { cursiveWidth, cursiveWord } from "@/components/ui/signature/cursive";
import { en } from "@/i18n/dictionaries/en";
import { pt } from "@/i18n/dictionaries/pt";

describe("cursiveWord", () => {
  it("emits one stroke per known glyph, starting at the baseline", () => {
    const strokes = cursiveWord("nó", 10, 80);
    expect(strokes).toHaveLength(2);
    expect(strokes[0].d.startsWith("M10 80 ")).toBe(true);
  });

  it("advances by the glyph width plus the gap, and spaces by 12", () => {
    // n is 12 wide; gap 2 → "o" starts at 24. A space adds 12 without a stroke.
    expect(cursiveWord("no", 10, 80)[1].d.startsWith("M24 80 ")).toBe(true);
    expect(cursiveWord("n o", 10, 80)[1].d.startsWith("M36 80 ")).toBe(true);
  });

  it("can write the New Year greeting of any year in both languages", () => {
    for (const { home } of [en, pt]) {
      const text = home.newYear.happy.replace("{year}", "0123456789");
      expect(cursiveWord(text, 0, 80)).toHaveLength(text.replace(" ", "").length);
    }
    expect(cursiveWidth("n o")).toBe(39);
  });

  it("scales relative coordinates and advances", () => {
    const [n, o] = cursiveWord("no", 0, 80, 2, 2);
    expect(n.d).toContain("c0 -10 0 -20 2 -28");
    expect(o.d.startsWith("M28 80 ")).toBe(true);
  });
});

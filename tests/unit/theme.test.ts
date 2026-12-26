import { describe, expect, it } from "vitest";
import { isThemePreference, nextPreference, resolveTheme, themeScript } from "@/lib/theme";

describe("theme", () => {
  it("resolves system from the OS setting and keeps an explicit choice", () => {
    expect(resolveTheme("system", true)).toBe("light");
    expect(resolveTheme("system", false)).toBe("dark");
    expect(resolveTheme("dark", true)).toBe("dark");
    expect(resolveTheme("light", false)).toBe("light");
  });

  it("cycles system → light → dark → system", () => {
    expect(nextPreference("system")).toBe("light");
    expect(nextPreference("light")).toBe("dark");
    expect(nextPreference("dark")).toBe("system");
  });

  it("accepts only the three preferences", () => {
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("sepia")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });

  it("ships an inline script that parses", () => {
    expect(() => new Function(themeScript)).not.toThrow();
  });
});

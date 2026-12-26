import { describe, expect, it } from "vitest";
import { format, getDictionary, isLocale, locales } from "@/i18n";
import { en } from "@/i18n/dictionaries/en";
import { pt } from "@/i18n/dictionaries/pt";
import { formatDate } from "@/lib/utils";

/** Every leaf path of a nested object: `nav.home`, `blog.readingTime`, … */
function paths(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, item]) =>
    item !== null && typeof item === "object" ? paths(item as object, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

describe("format", () => {
  it("fills named placeholders", () => {
    expect(format("{minutes} min read", { minutes: 3 })).toBe("3 min read");
    expect(format("{index} of {count}: {alt}", { index: 1, count: 2, alt: "Wireframe" })).toBe("1 of 2: Wireframe");
  });

  it("leaves unknown placeholders visible", () => {
    expect(format("Local time in {location}: {time}", { location: "Portugal" })).toBe("Local time in Portugal: {time}");
  });
});

describe("dictionaries", () => {
  it("have exactly the same keys in every locale", () => {
    expect(paths(pt).sort()).toEqual(paths(en).sort());
  });

  it("use the same placeholders in every locale", () => {
    const lookup = (dict: object, path: string) => path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], dict);
    for (const path of paths(en)) {
      expect(placeholders(lookup(pt, path) as string), path).toEqual(placeholders(lookup(en, path) as string));
    }
  });

  it("are returned per locale", () => {
    expect(getDictionary("en")).toBe(en);
    expect(getDictionary("pt")).toBe(pt);
  });
});

describe("locales", () => {
  it("recognises only the supported languages", () => {
    expect(locales).toEqual(["en", "pt"]);
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("fr")).toBe(false);
  });

  it("formats dates per locale, in UTC", () => {
    expect(formatDate("2026-11-20", "en")).toBe("Nov 20, 2026");
    expect(formatDate("2026-11-20", "pt")).toBe("20 de novembro de 2026");
  });
});

import { describe, expect, it } from "vitest";
import { fallbackLang, inLocale } from "@/lib/localized";
import { getPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";

const entry = (slug: string, locale: string) => ({ slug, locale });

describe("content per language", () => {
  const list = [entry("a", "en"), entry("a", "pt"), entry("b", "en"), entry("c", "pt"), entry("c", "en")];

  it("keeps one entry per slug, preferring the page's language", () => {
    expect(inLocale(list, "pt")).toEqual([entry("a", "pt"), entry("b", "en"), entry("c", "pt")]);
    expect(inLocale(list, "en")).toEqual([entry("a", "en"), entry("b", "en"), entry("c", "en")]);
  });

  it("marks an untranslated entry with the language it is written in", () => {
    expect(fallbackLang(entry("b", "en"), "pt")).toBe("en");
    expect(fallbackLang(entry("a", "pt"), "pt")).toBeUndefined();
  });

  it("lists the same slugs in every language", () => {
    const slugs = (items: { slug: string }[]) => items.map((item) => item.slug).sort();
    expect(slugs(getPosts("pt"))).toEqual(slugs(getPosts("en")));
    expect(slugs(getProjects("pt"))).toEqual(slugs(getProjects("en")));
    expect(getPosts("pt").every((post) => post.locale === "pt")).toBe(true);
  });
});

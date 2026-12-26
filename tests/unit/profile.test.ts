import { describe, expect, it } from "vitest";
import { getProfile, hasRealEmail, hasRealLinkedIn, localize } from "@/lib/profile";

describe("localize", () => {
  it("picks one side of every { en, pt } pair, through arrays and objects", () => {
    const value = {
      id: 1,
      title: { en: "Studies", pt: "Estudos" },
      items: [{ label: { en: "Portuguese", pt: "Português" }, tags: ["Kotlin"] }],
      paragraphs: { en: ["One", "Two"], pt: ["Um", "Dois"] },
    };
    expect(localize(value, "pt")).toEqual({
      id: 1,
      title: "Estudos",
      items: [{ label: "Português", tags: ["Kotlin"] }],
      paragraphs: ["Um", "Dois"],
    });
  });

  it("leaves objects that are not exactly a locale pair alone", () => {
    expect(localize({ en: "a", pt: "b", other: "c" }, "en")).toEqual({ en: "a", pt: "b", other: "c" });
  });
});

describe("getProfile", () => {
  it("returns plain strings in both languages", () => {
    for (const locale of ["en", "pt"] as const) {
      const profile = getProfile(locale);
      expect(typeof profile.role).toBe("string");
      expect(typeof profile.home.title).toBe("string");
      expect(profile.about.introduction.length).toBeGreaterThan(0);
      expect(profile.about.focus.every((item) => typeof item.title === "string")).toBe(true);
    }
    expect(getProfile("en").role).not.toBe(getProfile("pt").role);
  });

  it("derives mailto from the email and is cached per locale", () => {
    const profile = getProfile("en");
    expect(profile.mailto).toBe(`mailto:${profile.email}`);
    expect(getProfile("en")).toBe(profile);
  });

  it("detects placeholder contact details", () => {
    const profile = getProfile("en");
    expect(hasRealEmail({ ...profile, email: "hello@example.com" })).toBe(false);
    expect(hasRealLinkedIn({ ...profile, links: { ...profile.links, linkedin: "https://www.linkedin.com/" } })).toBe(false);
    expect(hasRealLinkedIn({ ...profile, links: { ...profile.links, linkedin: "https://www.linkedin.com/in/someone" } })).toBe(true);
  });
});

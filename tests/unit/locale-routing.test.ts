import { describe, expect, it } from "vitest";
import { localizeHref } from "@/i18n/LocaleLink";
import { localizePath, splitLocale } from "@/i18n/locales";
import { pickLocale } from "@/i18n/negotiate";
import { activeRoute } from "@/components/NavPill";

describe("pickLocale", () => {
  it("prefers a valid cookie over the browser", () => {
    expect(pickLocale("pt", "en-US,en;q=0.9")).toBe("pt");
    expect(pickLocale("fr", "pt-PT")).toBe("pt");
  });

  it("matches any regional variant of a supported language", () => {
    expect(pickLocale(undefined, "pt-BR,pt;q=0.9")).toBe("pt");
    expect(pickLocale(undefined, "en-GB")).toBe("en");
  });

  it("respects q-values and order", () => {
    expect(pickLocale(undefined, "fr-FR,fr;q=0.9,pt;q=0.8,en;q=0.7")).toBe("pt");
    expect(pickLocale(undefined, "en;q=0.5,pt;q=0.9")).toBe("pt");
    expect(pickLocale(undefined, "pt;q=0,en")).toBe("en");
  });

  it("falls back to English", () => {
    expect(pickLocale(undefined, null)).toBe("en");
    expect(pickLocale(undefined, "fr-FR,de;q=0.8")).toBe("en");
    expect(pickLocale(undefined, "*")).toBe("en");
  });
});

describe("locale paths", () => {
  it("prefixes and splits paths", () => {
    expect(localizePath("pt", "/")).toBe("/pt");
    expect(localizePath("en", "/blog/x")).toBe("/en/blog/x");
    expect(splitLocale("/pt/blog/x")).toEqual({ locale: "pt", path: "/blog/x" });
    expect(splitLocale("/pt")).toEqual({ locale: "pt", path: "/" });
    expect(splitLocale("/blog")).toEqual({ locale: null, path: "/blog" });
    expect(splitLocale("/ptx")).toEqual({ locale: null, path: "/ptx" });
  });

  it("translates the first segment per language, and back", () => {
    expect(localizePath("pt", "/about")).toBe("/pt/sobre");
    expect(localizePath("pt", "/projects/coderunner")).toBe("/pt/projetos/coderunner");
    expect(localizePath("en", "/projects/coderunner")).toBe("/en/projects/coderunner");
    expect(localizePath("en", "/about")).toBe("/en/about");
    expect(localizePath("pt", "/aboutx")).toBe("/pt/aboutx");
    expect(splitLocale("/pt/projetos/coderunner")).toEqual({ locale: "pt", path: "/projects/coderunner" });
    expect(splitLocale("/pt/about")).toEqual({ locale: "pt", path: "/about" });
    expect(splitLocale("/en/sobre")).toEqual({ locale: "en", path: "/sobre" });
  });

  it("localizes only bare site links", () => {
    expect(localizeHref("pt", "/about#contact")).toBe("/pt/sobre#contact");
    expect(localizeHref("pt", "/blog/x#intro")).toBe("/pt/blog/x#intro");
    expect(localizeHref("pt", "/?q=1")).toBe("/pt?q=1");
    expect(localizeHref("pt", "/en/blog")).toBe("/en/blog");
    expect(localizeHref("pt", "#top")).toBe("#top");
    expect(localizeHref("pt", "https://github.com")).toBe("https://github.com");
    expect(localizeHref("pt", "//cdn.example.com/x")).toBe("//cdn.example.com/x");
  });

  it("highlights the nav item regardless of language", () => {
    expect(activeRoute("/pt")).toEqual({ href: "/", exact: true });
    expect(activeRoute("/en/blog/post")).toEqual({ href: "/blog", exact: false });
    expect(activeRoute("/pt/about/")).toEqual({ href: "/about", exact: true });
    expect(activeRoute("/pt/sobre")).toEqual({ href: "/about", exact: true });
    expect(activeRoute("/pt/projetos/coderunner")).toEqual({ href: "/projects", exact: false });
  });
});

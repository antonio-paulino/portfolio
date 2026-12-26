import { describe, expect, it } from "vitest";
import { filterCommands, type Command } from "@/lib/command-filter";

const commands: Command[] = [
  { id: "about", group: "pages", groupLabel: "Pages", label: "About", kind: "link", href: "/about" },
  { id: "museum", group: "projects", groupLabel: "Projects", label: "MuseuM", detail: "Guia de exposições", keywords: "Kotlin Jetpack Compose", kind: "link", href: "/projects/museum" },
  { id: "kmp", group: "blog", groupLabel: "Blog", label: "Exploring Compose Multiplatform", keywords: "Kotlin Desktop", kind: "link", href: "/blog/kmp" },
  { id: "email", group: "contact", groupLabel: "Contacto", label: "Copy email", kind: "copy", value: "hello@example.com" },
];

const ids = (query: string) => filterCommands(commands, query).map((command) => command.id);

describe("filterCommands", () => {
  it("returns every command for an empty or blank query", () => {
    expect(ids("")).toEqual(["about", "museum", "kmp", "email"]);
    expect(ids("   ")).toHaveLength(4);
  });

  it("matches labels case-insensitively", () => {
    expect(ids("museum")).toEqual(["museum"]);
  });

  it("matches keywords and the localized group heading", () => {
    expect(ids("kotlin")).toEqual(["museum", "kmp"]);
    expect(ids("contacto")).toEqual(["email"]);
  });

  it("ignores accents, in the query and in the commands", () => {
    expect(ids("exposicoes")).toEqual(["museum"]);
    expect(ids("MÚSEUM")).toEqual(["museum"]);
  });

  it("requires every word of the query to match", () => {
    expect(ids("compose desktop")).toEqual(["kmp"]);
    expect(ids("compose nothing")).toEqual([]);
  });

  it("does not mutate the input", () => {
    const copy = [...commands];
    filterCommands(commands, "");
    expect(commands).toEqual(copy);
  });
});

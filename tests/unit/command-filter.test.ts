import { describe, expect, it } from "vitest";
import { filterCommands, groupCommands, popularTags, type Command } from "@/lib/command-filter";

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

describe("search in the text of the pages", () => {
  const pages: Command[] = [
    { id: "post", group: "blog", groupLabel: "Blog", label: "Execução distribuída", tags: ["gRPC", "Docker"], kind: "link", href: "/blog/post", sections: [{ text: "Um resumo." }, { id: "estado", title: "O estado no Redis", text: "Fica fora do servidor." }, { id: "limites", title: "Limites", text: "Cada contentor tem 512 MB de memória." }] },
    { id: "docker", group: "projects", groupLabel: "Projetos", label: "Docker à mão", tags: ["Docker"], kind: "link", href: "/projects/docker" },
  ];

  it("finds a section by its heading or its text, and says which", () => {
    expect(filterCommands(pages, "redis")[0].section?.id).toBe("estado");
    const [hit] = filterCommands(pages, "memoria");
    expect(hit.section?.id).toBe("limites");
    expect(hit.excerpt).toContain("512 MB de memória");
  });

  it("puts a match in the name before one in the tags, and its group first", () => {
    const hits = filterCommands(pages, "docker");
    expect(hits.map(({ id }) => id)).toEqual(["docker", "post"]);
    expect(groupCommands(hits).map(({ value }) => value)).toEqual(["projects", "blog"]);
  });

  it("has no section when the name already shows the match", () => {
    expect(filterCommands(pages, "execucao")[0].section).toBeUndefined();
  });

  it("offers the most used tags", () => {
    expect(popularTags(pages, 1)).toEqual(["Docker"]);
  });
});

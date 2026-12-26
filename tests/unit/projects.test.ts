import type { Project } from "@content";
import { describe, expect, it } from "vitest";
import { getAdjacentProjects } from "@/lib/projects";

const list = ["a", "b", "c"].map((slug) => ({ slug }) as unknown as Project);

describe("getAdjacentProjects", () => {
  it("follows the order of the list", () => {
    expect(getAdjacentProjects("b", list)).toEqual({ previous: list[0], next: list[2] });
  });

  it("stops at both ends and knows only listed slugs", () => {
    expect(getAdjacentProjects("a", list).previous).toBeUndefined();
    expect(getAdjacentProjects("c", list).next).toBeUndefined();
    expect(getAdjacentProjects("missing", list)).toEqual({});
  });
});

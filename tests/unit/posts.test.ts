import type { Post } from "@content";
import { describe, expect, it } from "vitest";
import { getAdjacentPosts, getRelatedPosts } from "@/lib/posts";

// Only the fields the helpers read; the rest of `Post` is irrelevant here.
const post = (slug: string, date: string, tags: string[]) => ({ slug, date, tags }) as unknown as Post;

// Newest first, as getPosts() returns them.
const list = [
  post("e", "2026-05-01", ["kotlin", "compose"]),
  post("d", "2026-04-01", ["java"]),
  post("c", "2026-03-01", ["kotlin", "compose", "android"]),
  post("b", "2026-02-01", ["kotlin"]),
  post("a", "2026-01-01", ["docker"]),
];

describe("getAdjacentPosts", () => {
  it("returns the older post as previous and the newer one as next", () => {
    const { previous, next } = getAdjacentPosts("c", list);
    expect(previous?.slug).toBe("b");
    expect(next?.slug).toBe("d");
  });

  it("has no next for the newest post and no previous for the oldest", () => {
    expect(getAdjacentPosts("e", list).next).toBeUndefined();
    expect(getAdjacentPosts("a", list).previous).toBeUndefined();
  });

  it("returns nothing for an unknown slug", () => {
    expect(getAdjacentPosts("missing", list)).toEqual({});
  });
});

describe("getRelatedPosts", () => {
  it("ranks by shared tags, skipping itself and the pager's neighbours", () => {
    // Neighbours of "a" are "b" (next); "c" and "e" share no tag with "a".
    expect(getRelatedPosts(list[4], list, 3)).toEqual([]);
    // For "e": neighbour "d" is skipped; "c" shares 2 tags, "b" shares 1.
    expect(getRelatedPosts(list[0], list, 3).map((p) => p.slug)).toEqual(["c", "b"]);
  });

  it("respects the limit", () => {
    expect(getRelatedPosts(list[0], list, 1).map((p) => p.slug)).toEqual(["c"]);
  });
});

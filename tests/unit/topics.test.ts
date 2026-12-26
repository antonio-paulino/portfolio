import { describe, expect, it } from "vitest";
import { topicsByUse } from "@/lib/topics";

describe("topicsByUse", () => {
  it("lists each tag once, most used first, then by name", () => {
    expect(topicsByUse([{ tags: ["Redis", "Kotlin"] }, { tags: ["Kotlin", "Android"] }, { tags: [] }])).toEqual(["Kotlin", "Android", "Redis"]);
  });
});

import { describe, expect, it } from "vitest";
import { excerptAround, findWord, fold, markMatches, queryWords } from "@/lib/search-match";
import { articleSections, htmlToText } from "@/lib/search-sections";

const marked = (text: string, query: string) => markMatches(text, queryWords(query)).filter(({ match }) => match).map((part) => part.text);

describe("search matching", () => {
  it("marks every match in the original text, accents included", () => {
    expect(marked("Execução e execuções", "execucao execucoes")).toEqual(["Execução", "execuções"]);
    expect(markMatches("Redis", ["redis"])).toEqual([{ text: "Redis", match: true }]);
    expect(markMatches("Redis", [])).toEqual([{ text: "Redis", match: false }]);
  });

  it("only finds one or two letters at the start of a word", () => {
    expect(findWord(fold("Docker"), "c")).toBe(-1);
    expect(findWord(fold("Java, C"), "c")).toBe(6);
  });

  it("cuts an excerpt around the match at whole words", () => {
    const text = `${"antes ".repeat(40)}alvo ${"depois ".repeat(40)}`.trim();
    const excerpt = excerptAround(text, ["alvo"]);
    expect(excerpt).toMatch(/^… antes .*alvo depois.* …$/);
    expect(excerpt.length).toBeLessThan(170);
    expect(excerptAround("curto", ["nada"])).toBe("curto");
  });
});

describe("text of an article", () => {
  it("drops tags and code and decodes entities", () => {
    expect(htmlToText("<p>A &#x26; B</p><pre><code>x</code></pre><p><strong>C</strong>&nbsp;d</p>")).toBe("A & B C d");
  });

  it("reads a table as sentences", () => {
    expect(htmlToText("<table><tr><th>Limit</th> <th>Value</th></tr><tr><td>Memory</td><td>256 MB</td></tr></table>")).toBe("Limit, Value. Memory, 256 MB.");
  });

  it("pairs each heading with the text under it", () => {
    const sections = articleSections("<p>Intro</p><h2>One</h2><p>First</p><h3>Two</h3><p>Second</p>", [
      { id: "one", title: "One" },
      { id: "two", title: "Two" },
    ]);
    expect(sections).toEqual([{ text: "Intro" }, { id: "one", title: "One", text: "First" }, { id: "two", title: "Two", text: "Second" }]);
  });
});

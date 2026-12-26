import { describe, expect, it } from "vitest";
import rehypeMermaidRaw from "@/lib/rehype-mermaid-raw";

type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };

const text = (value: string): Node => ({ type: "text", value });
const code = (lang: string | string[], value: string): Node => ({
  type: "element",
  tagName: "code",
  properties: { className: lang },
  children: [text(value)],
});
const pre = (child: Node): Node => ({ type: "element", tagName: "pre", properties: {}, children: [child] });
const root = (...children: Node[]): Node => ({ type: "root", children });

const run = (tree: Node) => {
  rehypeMermaidRaw()(tree);
  return tree;
};

describe("rehypeMermaidRaw", () => {
  it("moves a mermaid block's source into data-mermaid and drops the <code> child", () => {
    const tree = run(root(pre(code(["language-mermaid"], "graph LR; A --> B"))));
    const block = tree.children![0];
    expect(block.properties).toEqual({ dataMermaid: "graph LR; A --> B" });
    expect(block.children).toEqual([]);
  });

  it("accepts a className string as well as an array", () => {
    const tree = run(root(pre(code("language-mermaid", "flowchart TD"))));
    expect(tree.children![0].properties).toEqual({ dataMermaid: "flowchart TD" });
  });

  it("leaves other languages for the syntax highlighter", () => {
    const original = pre(code(["language-kotlin"], "fun main() {}"));
    const tree = run(root(original));
    expect(tree.children![0].children![0].tagName).toBe("code");
  });

  it("finds mermaid blocks nested inside other elements", () => {
    const section: Node = { type: "element", tagName: "section", children: [pre(code(["language-mermaid"], "pie"))] };
    const tree = run(root(section));
    expect(tree.children![0].children![0].properties).toEqual({ dataMermaid: "pie" });
  });
});

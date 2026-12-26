/**
 * Rehype plugin (runs before rehype-pretty-code): turns
 * `<pre><code class="language-mermaid">…</code></pre>` into `<pre data-mermaid="…">`
 * with no <code> child, so the syntax highlighter skips it and the MDX `pre`
 * component can hand the raw source to <MermaidDiagram>.
 */

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function isMermaidCode(node: HastNode | undefined): boolean {
  if (!node || node.type !== "element" || node.tagName !== "code") return false;
  const className = node.properties?.className;
  const classes = Array.isArray(className) ? className : typeof className === "string" ? className.split(" ") : [];
  return classes.includes("language-mermaid");
}

function walk(node: HastNode) {
  for (const child of node.children ?? []) {
    if (child.type === "element" && child.tagName === "pre") {
      const code = child.children?.find((c) => c.type === "element");
      if (isMermaidCode(code)) {
        child.properties = { dataMermaid: textOf(code!) };
        child.children = [];
        continue;
      }
    }
    walk(child);
  }
}

export default function rehypeMermaidRaw() {
  return (tree: HastNode) => walk(tree);
}

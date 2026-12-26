import type { ComponentProps } from "react";
import { CodeBlock } from "@/components/mdx/CodeBlock";
import { MermaidDiagram } from "@/components/mdx/MermaidDiagram";

type PreProps = ComponentProps<"pre"> & { "data-mermaid"?: string };

/** MDX `pre`: mermaid blocks (marked by `rehype-mermaid-raw`) become diagrams; everything else is Shiki output with a copy button. */
export function Pre({ "data-mermaid": mermaid, ...props }: PreProps) {
  if (typeof mermaid === "string") return <MermaidDiagram chart={mermaid} />;
  return <CodeBlock {...props} />;
}

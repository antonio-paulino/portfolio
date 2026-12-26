import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { en } from "../i18n/dictionaries/en";
import { pt } from "../i18n/dictionaries/pt";

type Tree = Parameters<ReturnType<typeof rehypeAutolinkHeadings>>[0];

/**
 * Rehype plugin (runs after rehype-slug): appends a discreet `#` link to every h2 and h3,
 * named in the file's language (`media.headingAnchor`). A file in a `pt/` folder is the
 * Portuguese translation; every other one is English.
 */
export default function rehypeHeadingAnchors() {
  return (tree: Tree, file: { path?: string }) => {
    // The folder that holds the file (Windows or POSIX separators).
    const folder = (file.path ?? "").replaceAll("\\", "/").split("/").at(-2);
    const t = folder === "pt" ? pt : en;
    const append = rehypeAutolinkHeadings({
      behavior: "append",
      test: ["h2", "h3"],
      properties: { className: ["heading-anchor"], ariaLabel: t.media.headingAnchor },
      content: { type: "element", tagName: "span", properties: { ariaHidden: "true" }, children: [{ type: "text", value: "#" }] },
    });
    append(tree);
  };
}

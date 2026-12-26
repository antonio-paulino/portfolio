import { Figure, MdxImg } from "@/components/mdx/MdxImage";
import { MdxTable } from "@/components/mdx/MdxTable";
import { Pre } from "@/components/mdx/Pre";
import type { MDXComponents } from "@/components/MDXContent";

/** Components available to blog posts: `<Figure>` in JSX, plus markdown `img`, tables (scrollable on mobile) and ```mermaid blocks. */
export const blogComponents = {
  Figure,
  img: MdxImg,
  pre: Pre,
  table: MdxTable,
} as MDXComponents;

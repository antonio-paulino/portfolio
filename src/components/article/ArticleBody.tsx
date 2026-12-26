import { blogComponents } from "@/components/mdx/components";
import { MDXContent } from "@/components/MDXContent";
import { frameGridWide, frameInset } from "@/components/ui/frame-styles";
import type { IndexEntry } from "@/components/ui/SectionIndex";
import { SideIndex } from "@/components/ui/SideIndex";
import { cn } from "@/lib/utils";

type ArticleBodyProps = { code: string; toc: readonly IndexEntry[]; tocLabel: string };

/**
 * The reading part of a post or a project: the sticky index on the narrow track (two or more
 * headings) and the prose on the wide one, with the editorial styles and the MDX components.
 * Running text keeps a 65ch measure (`prose-editorial`); code, figures and tables use the full 46rem.
 */
export function ArticleBody({ code, toc, tocLabel }: ArticleBodyProps) {
  return (
    <div className={cn("pt-10 pb-12 md:pt-16 md:pb-20", frameGridWide, frameInset)}>
      {toc.length > 1 && <SideIndex entries={toc} label={tocLabel} />}
      <div className="prose prose-invert prose-editorial max-w-184 min-w-0 text-[1.0625rem] lg:col-start-2 prose-h2:text-[1.75rem] prose-h3:text-xl">
        <MDXContent code={code} components={blogComponents} />
      </div>
    </div>
  );
}

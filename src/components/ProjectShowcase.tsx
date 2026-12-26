import type { Project } from "@content";
import { ProjectSketch } from "@/components/diagrams/ProjectSketch";
import { drawingPanel, frameRowHeading, frameRowHover } from "@/components/ui/frame-styles";
import { InlineMarkdown } from "@/components/ui/InlineMarkdown";
import { rowTitle, stretchedLink } from "@/components/ui/row";
import { TagList } from "@/components/ui/TagList";
import { TextLink } from "@/components/ui/TextLink";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

/**
 * One project on /projects, as a full-width row of the frame: its line drawing on the narrow
 * track, title, summary and tags on the wide one (`md:pl-10` puts them on that track's edge).
 * The whole row opens the project page; the write-up link sits above it.
 */
export async function ProjectShowcase({ project }: { project: Project }) {
  const { work } = (await getI18n()).dict;
  return (
    <article
      id={project.slug}
      aria-labelledby={`${project.slug}-title`}
      className={cn("group relative grid md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]", frameRowHover)}
    >
      <div className={cn("flex items-center border-line max-md:border-b md:border-r", drawingPanel)}>
        <ProjectSketch slug={project.slug} />
      </div>
      <div className="self-center px-6 pt-6 pb-8 md:py-8 md:pr-12 md:pl-10">
        <h2 id={`${project.slug}-title`} className={frameRowHeading}>
          <Link href={project.permalink} className={cn(stretchedLink, "after:rounded-none focus-visible:after:-outline-offset-2")}>
            <span className={cn("inline-block", rowTitle)}>{project.title}</span>
          </Link>
        </h2>
        <p className="mt-2.5 max-w-160 text-pretty text-ink-secondary">
          <InlineMarkdown tokens={project.summary.tokens} />
        </p>
        <TagList tags={project.tags} className="mt-4" />
        {project.blogSlug && (
          <TextLink href={`/blog/${project.blogSlug}`} className="relative z-10 mt-4">
            {work.writeUp}
          </TextLink>
        )}
      </div>
    </article>
  );
}

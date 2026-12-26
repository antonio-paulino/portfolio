import type { Project } from "@content";
import { ProjectSketch } from "@/components/diagrams/ProjectSketch";
import { drawingPanel, frameBleed, frameHeading, frameInset, frameTitleRow } from "@/components/ui/frame-styles";
import { rowTitle, stretchedLink } from "@/components/ui/row";
import { TagList } from "@/components/ui/TagList";
import { TextLink } from "@/components/ui/TextLink";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

/**
 * One column, two from md, three from lg, with a rule between the cells of a row. A row's
 * first cell keeps a transparent one, so every drawing has the same width (and height).
 */
const cellRules = "border-t border-line md:border-l md:max-lg:odd:border-l-transparent lg:nth-[3n+1]:border-l-transparent";

/** A row's first cell lines its text up with the frame's inner edge. */
const cellText = "md:max-lg:group-odd:pl-12 lg:group-nth-[3n+1]:pl-12";

/** Hairline cells, each one link: a line drawing over the title, the tagline and a few tags. */
export async function ProjectGrid({ projects }: { projects: readonly Project[] }) {
  const { home } = (await getI18n()).dict;
  return (
    <section aria-labelledby="projects-title" className={cn("pt-12 md:pt-18", frameInset)}>
      <div className={frameTitleRow}>
        <h2 id="projects-title" className={frameHeading}>
          {home.moreProjects}
        </h2>
        <TextLink href="/projects" className="self-start text-base md:self-auto">
          {home.allProjects}
        </TextLink>
      </div>
      <ul className={cn("mt-9 grid md:grid-cols-2 lg:grid-cols-3", frameBleed)}>
        {projects.map((project) => (
          <li key={project.slug} className={cn("group relative transition-colors hover:bg-surface/55", cellRules)}>
            <div className={cn("border-b border-line", drawingPanel)}>
              <ProjectSketch slug={project.slug} />
            </div>
            <div className={cn("px-6 pt-6 pb-7", cellText)}>
              <h3 className="text-xl leading-snug font-semibold tracking-tight text-ink-primary">
                <Link href={project.permalink} className={cn(stretchedLink, "after:rounded-none focus-visible:after:-outline-offset-2")}>
                  <span className={cn("inline-block", rowTitle)}>{project.title}</span>
                </Link>
              </h3>
              <p className="mt-1.5 text-row text-ink-secondary">{project.tagline}</p>
              <TagList tags={project.tags.slice(0, 3)} className="mt-4" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

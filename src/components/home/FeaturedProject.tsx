import type { Project } from "@content";
import { GallerySlideView } from "@/components/gallery/GallerySlideView";
import { drawingPanel, frameBleed, frameGrid, frameHeading, frameInset } from "@/components/ui/frame-styles";
import { TextLink } from "@/components/ui/TextLink";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

/**
 * The project picked in `profile.yaml` (`home.featured`): title, a short summary and its
 * links, then the first slide of its gallery across the whole frame.
 */
export async function FeaturedProject({ project, summary }: { project: Project; summary: string }) {
  const { dict } = await getI18n();
  const slide = project.gallery[0];
  return (
    <section aria-labelledby="featured-title" className={cn("pt-12 md:pt-18", frameInset)}>
      <div className={frameGrid}>
        <h2 id="featured-title" className={frameHeading}>
          {project.title}
        </h2>
        <div>
          <p className="max-w-152 text-[1.0625rem] leading-relaxed text-pretty text-ink-secondary">{summary}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            <TextLink href={project.permalink} className="text-base">
              {dict.work.explore}
            </TextLink>
            {project.blogSlug && (
              <TextLink href={`/blog/${project.blogSlug}`} className="text-base">
                {dict.work.writeUp}
              </TextLink>
            )}
          </div>
        </div>
      </div>
      {slide ? (
        <div className={cn("mt-10 border-t border-line px-6 py-10 md:mt-14 md:px-12 md:py-14", frameBleed, drawingPanel)}>
          <GallerySlideView slide={slide} t={dict.diagrams} />
        </div>
      ) : (
        <div className="h-12 md:h-18" />
      )}
    </section>
  );
}

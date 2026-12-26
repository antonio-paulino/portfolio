import { GalleryCarousel } from "@/components/gallery/GalleryCarousel";
import { GallerySlideView } from "@/components/gallery/GallerySlideView";
import { format } from "@/i18n";
import { getI18n } from "@/i18n/server";
import type { GallerySlide } from "@/lib/projects";

type ProjectGalleryProps = {
  title: string;
  slides: readonly GallerySlide[];
  /** First slide is above the fold (eager image loading). */
  priority?: boolean;
};

/**
 * Gallery of a project or a post, a full-width band of its frame, with slides (inline SVG diagrams, screenshots or photos), thin
 * progress bars, discreet previous / next buttons and a monospace caption.
 * Slides are rendered on the server; only the switching logic is client-side.
 */
export async function ProjectGallery({ title, slides, priority = false }: ProjectGalleryProps) {
  const { dict } = await getI18n();
  return (
    <GalleryCarousel
      label={format(dict.work.gallery, { title })}
      slides={slides.map((slide, i) => ({
        key: `${slide.type}-${i}`,
        alt: slide.alt,
        caption: slide.caption,
        node: <GallerySlideView slide={slide} t={dict.diagrams} priority={priority && i === 0} />,
      }))}
    />
  );
}

import Image from "next/image";
import { CodeRunnerDiagram } from "@/components/diagrams/CodeRunnerDiagram";
import { InstantMessagingDiagram } from "@/components/diagrams/InstantMessagingDiagram";
import type { Dictionary } from "@/i18n";
import type { GallerySlide } from "@/lib/projects";

type GallerySlideViewProps = { slide: GallerySlide; t: Dictionary["diagrams"]; priority?: boolean };

/**
 * Resolves one `gallery` entry from the frontmatter to its visual (diagram labels in `t`).
 * Both sit in a panel of the frame, which gives them their room.
 */
export function GallerySlideView({ slide, t, priority = false }: GallerySlideViewProps) {
  if (slide.type === "image") {
    const { src, blurDataURL } = slide.src;
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-line">
        <Image
          src={src}
          alt={slide.alt}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 1104px, 100vw"
          placeholder={blurDataURL ? "blur" : "empty"}
          blurDataURL={blurDataURL}
          unoptimized={src.endsWith(".svg")}
          className={slide.fit === "contain" ? "object-contain" : "object-cover"}
        />
      </div>
    );
  }

  switch (slide.diagramId) {
    case "coderunner":
      return <CodeRunnerDiagram t={t.codeRunner} />;
    case "instant-messaging":
      return <InstantMessagingDiagram t={t.instantMessaging} />;
  }
}

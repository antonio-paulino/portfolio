import { s } from "velite";

/**
 * Velite-only (imports `velite`): one `gallery` slide of a project or a post.
 * - `diagram`: one of the inline SVG diagrams.
 * - `image`: a screenshot or photo, either next to the MDX (`../images/photo.jpg`, copied to
 *   /static with a hash) or in public/ (`/screenshots/app.png`). The build measures it and adds
 *   a blurred placeholder. `fit: contain` shows it whole (portrait phone screenshots) instead of
 *   filling the 16:9 frame.
 */
export const gallerySlide = s.discriminatedUnion("type", [
  s.object({
    type: s.literal("diagram"),
    diagramId: s.enum(["coderunner", "instant-messaging"]),
    alt: s.string(),
    caption: s.string().optional(),
  }),
  s.object({
    type: s.literal("image"),
    src: s.image({ absoluteRoot: "public" }),
    alt: s.string().min(1),
    caption: s.string().optional(),
    fit: s.enum(["cover", "contain"]).default("cover"),
  }),
]);

/* eslint-disable @next/next/no-img-element --
 * Images whose size the build could not measure (remote URLs) fall back to a plain <img>. */
import type { ComponentProps } from "react";
import Image from "next/image";
import { Zoomable } from "@/components/ui/Zoomable";

const frame = "overflow-hidden rounded-xl border border-line bg-surface/50";
const caption = "mt-2.5 text-center font-mono text-xs text-ink-secondary";
/** Figures span the full `max-w-3xl` column (768px). */
const sizes = "(min-width: 768px) 768px, 100vw";
/** Never upscaled; a portrait photo is capped at 75% of the viewport and centred in the frame. */
const fit = "mx-auto block h-auto max-h-[75vh] w-auto max-w-full";

type PictureProps = { src: string; alt: string; width?: number | string; height?: number | string; blurDataURL?: string };

/**
 * One photo in a post or project body. With the size measured at build time (`remarkImages`),
 * next/image serves a resized, modern-format copy and reserves its space, with a blurred
 * placeholder while it loads. SVGs are drawn as they are.
 */
function Picture({ src, alt, width, height, blurDataURL }: PictureProps) {
  const w = Number(width);
  const h = Number(height);
  if (!(w > 0 && h > 0)) {
    return <img src={src} alt={alt} loading="lazy" decoding="async" className={fit} />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={w}
      height={h}
      sizes={sizes}
      placeholder={blurDataURL ? "blur" : "empty"}
      blurDataURL={blurDataURL}
      unoptimized={src.endsWith(".svg")}
      className={fit}
    />
  );
}

type FigureProps = PictureProps & { caption?: string };

/** Block-level editorial image for MDX: `<Figure src="…" alt="…" caption="…" />`. Click-to-expand. */
export function Figure({ caption: text, ...picture }: FigureProps) {
  return (
    <figure className="not-prose my-8">
      <Zoomable label={picture.alt} caption={text} className={frame}>
        <Picture {...picture} />
      </Zoomable>
      {text && <figcaption className={caption}>{text}</figcaption>}
    </figure>
  );
}

type MdxImgProps = ComponentProps<"img"> & { "data-blur"?: string };

/**
 * Markdown `![alt](src "caption")`. Markdown puts images inside a <p>, so this
 * uses block-styled <span>s instead of <figure> to keep the HTML valid.
 */
export function MdxImg({ src, alt = "", title, width, height, "data-blur": blurDataURL }: MdxImgProps) {
  if (typeof src !== "string") return null;
  return (
    <span className="not-prose my-8 block">
      <Zoomable as="span" label={alt} caption={title} className={frame}>
        <Picture src={src} alt={alt} width={width} height={height} blurDataURL={blurDataURL} />
      </Zoomable>
      {title && <span className={`block ${caption}`}>{title}</span>}
    </span>
  );
}

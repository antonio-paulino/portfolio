import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import type { Locale } from "@/i18n/locales";
import { getProfile } from "@/lib/profile";
import { ogColor as color, OgMonogram, OgSignature } from "./og-parts";

type OgFonts = NonNullable<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"]>;

/** Shared OpenGraph card (1200×630) in the site palette. Satori: flexbox only, inline styles. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

type OgCardProps = {
  /** Language of the header (role) and of the footer's fallback line (location). */
  locale: Locale;
  /** Small label at the top right, e.g. "Blog · Nov 20, 2026". */
  eyebrow: string;
  title: string;
  description?: string;
  tags?: readonly string[];
};

// Inter 4.1 TTFs (SIL OFL, see Inter-LICENSE.txt). Satori cannot read woff2. Read once per
// process and reused by every card, whether prerendered or rendered on demand.
const fontDir = join(process.cwd(), "src/assets/fonts");
let fonts: Promise<OgFonts> | undefined;

function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(fontDir, "Inter-Regular.ttf")),
    readFile(join(fontDir, "Inter-SemiBold.ttf")),
  ]).then(([regular, semibold]) => [
    { name: "Inter", data: regular, weight: 400, style: "normal" },
    { name: "Inter", data: semibold, weight: 600, style: "normal" },
  ]);
  return fonts;
}

export async function ogImage(props: OgCardProps) {
  return new Response(await renderPng(props), { headers: { "content-type": ogContentType } });
}

/**
 * Renders the card to PNG bytes inside `use cache`. With Cache Components, async file reads
 * (the TTFs above, and the WASM/fonts `next/og` loads on its first render in a build worker)
 * count as uncached IO, which would turn the first card a worker renders into a dynamic
 * route. Caching the bytes keeps every card prerendered; they only change on a new build.
 */
async function renderPng(props: OgCardProps): Promise<Uint8Array<ArrayBuffer>> {
  "use cache";
  cacheLife("max");
  const image = new ImageResponse(<OgCard {...props} />, { ...ogSize, fonts: await loadFonts() });
  return new Uint8Array(await image.arrayBuffer());
}

/**
 * Full-bleed canvas with the site's blue glow at the top. Header: monogram, name and role
 * (left), the eyebrow in blue (right). Below: the title, the summary, and a footer rule with
 * the tags (or the location) and the hand-drawn signature.
 */
function OgCard({ locale, eyebrow, title, description, tags = [] }: OgCardProps) {
  // Long titles wrap to three lines: smaller type and a shorter summary, so the card never overflows.
  const long = title.length > 50;
  const summary = long && description ? clip(description, 100) : description;
  const profile = getProfile(locale);
  const footnote = tags.length > 0 ? tags.slice(0, 5).join("  ·  ") : profile.location;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 80px 56px",
        fontFamily: "Inter",
        color: color.ink,
        backgroundColor: color.canvas,
        backgroundImage: "radial-gradient(ellipse 70% 80% at 50% 0%, rgba(0, 82, 155, 0.38), rgba(13, 15, 19, 0))",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <OgMonogram size={60} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 26, fontWeight: 600 }}>{profile.name}</div>
            <div style={{ fontSize: 22, color: color.secondary }}>{profile.role}</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 20,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: color.interactive,
          }}
        >
          {eyebrow}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontSize: long ? 58 : 84, fontWeight: 600, lineHeight: 1.05, letterSpacing: "-0.03em", maxWidth: 1000 }}>
          {title}
        </div>
        {summary && <div style={{ fontSize: 29, lineHeight: 1.45, color: color.secondary, maxWidth: 940 }}>{summary}</div>}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          borderTop: `1px solid ${color.line}`,
          paddingTop: 22,
        }}
      >
        <div style={{ display: "flex", fontSize: 21, letterSpacing: "0.04em", color: color.secondary, paddingBottom: 6 }}>
          {footnote}
        </div>
        <OgSignature width={230} />
      </div>
    </div>
  );
}

/** Trims a summary to fit two or three lines on the card. */
export function clip(text: string, max = 140) {
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/[\s,;:—-]+$/, "")}…`;
}

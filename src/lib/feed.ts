import { siteConfig } from "@/config/site";

/** Escapes text for XML element content and attribute values. */
export function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Feed readers resolve nothing relative to the site: make root-relative links absolute. */
export function absolutize(html: string, origin: string = siteConfig.siteUrl) {
  return html.replace(/(href|src)="\/(?!\/)/g, (_, attr: string) => `${attr}="${origin}/`);
}

/** Wraps HTML in CDATA; a literal `]]>` inside is split across two sections. */
export function cdata(value: string) {
  return `<![CDATA[${value.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;
}

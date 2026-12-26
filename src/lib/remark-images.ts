/**
 * Remark plugin for MDX bodies (Velite only; it replaces Velite's `copyLinkedFiles`).
 *
 * - A relative file next to the MDX (`![](./images/photo.jpg)`, `<Figure src="../images/x.png" />`,
 *   `[slides](./talk.pdf)`) is copied to `public/static/` with a content hash, like Velite does.
 * - Every image, relative or in `public/` (`/images/photo.jpg`), also gets its real `width`,
 *   `height` and a tiny blurred placeholder, so `MdxImg` / `Figure` can use next/image with no
 *   layout shift. Markdown images carry them as `width`, `height` and `data-blur`; JSX ones as
 *   `width`, `height` and `blurDataURL` (only when the author did not set them).
 *
 * A missing file fails the build.
 */

export type Asset = { src: string; width?: number; height?: number; blurDataURL?: string };
/** Resolves `url`, written in the file at `from`, to its public asset (undefined: leave it as is). */
export type Resolve = (url: string, from: string, isImage: boolean) => Promise<Asset | undefined>;

type Attribute = { type: string; name?: string; value?: unknown };
type MdastNode = {
  type: string;
  url?: string;
  name?: string | null;
  attributes?: Attribute[];
  data?: { hProperties?: Record<string, unknown> };
  children?: MdastNode[];
};

const imagePattern = /\.(png|jpe?g|webp|avif|gif|svg)$/i;
const linkedAttributes = ["src", "href", "poster"];
/** Paths this plugin handles: relative ones and files in public/ (not `//cdn`, `https:`, `#id`, `mailto:`). */
const isLocal = (url: string) => !/^([a-z][a-z\d+.-]*:|\/\/|#|\?)/i.test(url);

export const isImagePath = (url: string) => imagePattern.test(url.replace(/[?#].*$/, ""));

function walk(node: MdastNode, visit: (node: MdastNode) => void) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

function sizeProps(asset: Asset) {
  return asset.width && asset.height ? { width: asset.width, height: asset.height } : {};
}

async function markdownNode(node: MdastNode, from: string, resolve: Resolve) {
  if (!node.url || !isLocal(node.url)) return;
  const isImage = node.type === "image";
  if (!isImage && node.url.startsWith("/")) return; // a link to a page of the site
  const asset = await resolve(node.url, from, isImage);
  if (!asset) return;
  node.url = asset.src;
  if (!isImage) return;
  node.data ??= {};
  node.data.hProperties = { ...node.data.hProperties, ...sizeProps(asset), ...(asset.blurDataURL && { dataBlur: asset.blurDataURL }) };
}

async function jsxNode(node: MdastNode, from: string, resolve: Resolve) {
  const attributes = node.attributes ?? [];
  const has = (name: string) => attributes.some((attribute) => attribute.name === name);
  for (const attribute of [...attributes]) {
    const { name, value } = attribute;
    if (attribute.type !== "mdxJsxAttribute" || !name || !linkedAttributes.includes(name)) continue;
    if (typeof value !== "string" || !isLocal(value)) continue;
    const isImage = name !== "href" && isImagePath(value);
    if (!isImage && value.startsWith("/")) continue;
    const asset = await resolve(value, from, isImage);
    if (!asset) continue;
    attribute.value = asset.src;
    if (name !== "src" || !isImage) continue;
    const extra: [string, string | number | undefined][] = [
      ["width", asset.width],
      ["height", asset.height],
      ["blurDataURL", asset.blurDataURL],
    ];
    for (const [key, extraValue] of extra) {
      if (extraValue !== undefined && !has(key)) attributes.push({ type: "mdxJsxAttribute", name: key, value: String(extraValue) });
    }
  }
}

export function remarkImages({ resolve }: { resolve: Resolve }) {
  return async (tree: MdastNode, file: { path?: string }) => {
    const from = file.path ?? "";
    const pending: Promise<void>[] = [];
    walk(tree, (node) => {
      if (node.type === "image" || node.type === "link" || node.type === "definition") pending.push(markdownNode(node, from, resolve));
      if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") pending.push(jsxNode(node, from, resolve));
    });
    await Promise.all(pending);
  };
}

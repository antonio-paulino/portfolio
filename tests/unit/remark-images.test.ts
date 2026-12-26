import { describe, expect, it } from "vitest";
import { isImagePath, remarkImages, type Resolve } from "@/lib/remark-images";

/** Fake resolver: relative files go to /static, images are 1200×800 with a blur. */
const calls: [string, boolean][] = [];
const resolve: Resolve = async (url, _from, isImage) => {
  calls.push([url, isImage]);
  const src = url.startsWith("/") ? url : `/static/${url.split("/").pop()}`;
  return isImage ? { src, width: 1200, height: 800, blurDataURL: "data:image/webp;base64,x" } : { src };
};

const run = async (children: object[]) => {
  calls.length = 0;
  const tree = { type: "root", children };
  await remarkImages({ resolve })(tree as never, { path: "content/blog/post.mdx" });
  return tree.children as Record<string, never>[];
};

describe("remarkImages", () => {
  it("copies and measures a relative markdown image", async () => {
    const [image] = await run([{ type: "image", url: "./images/photo.jpg" }]);
    expect(image).toMatchObject({
      url: "/static/photo.jpg",
      data: { hProperties: { width: 1200, height: 800, dataBlur: "data:image/webp;base64,x" } },
    });
  });

  it("measures an image in public/ without moving it", async () => {
    const [image] = await run([{ type: "image", url: "/screenshots/app.png" }]);
    expect(image).toMatchObject({ url: "/screenshots/app.png", data: { hProperties: { width: 1200 } } });
  });

  it("leaves remote images, site links and anchors alone", async () => {
    await run([
      { type: "image", url: "https://example.com/a.png" },
      { type: "link", url: "/blog/other-post", children: [] },
      { type: "link", url: "#section", children: [] },
      { type: "link", url: "mailto:someone@example.com", children: [] },
    ]);
    expect(calls).toEqual([]);
  });

  it("copies a relative file link without measuring it", async () => {
    const [link] = await run([{ type: "link", url: "./slides.pdf", children: [] }]);
    expect(link.url).toBe("/static/slides.pdf");
    expect(calls).toEqual([["./slides.pdf", false]]);
  });

  it("adds the size to a JSX Figure unless the author set it", async () => {
    const attribute = (name: string, value: string) => ({ type: "mdxJsxAttribute", name, value });
    const [figure] = await run([
      { type: "mdxJsxFlowElement", name: "Figure", attributes: [attribute("src", "../images/x.webp"), attribute("width", "600")] },
    ]);
    expect(figure.attributes).toEqual([
      attribute("src", "/static/x.webp"),
      attribute("width", "600"),
      attribute("height", "800"),
      attribute("blurDataURL", "data:image/webp;base64,x"),
    ]);
  });
});

describe("isImagePath", () => {
  it("matches image extensions, ignoring a query or hash", () => {
    expect(isImagePath("./a.JPG")).toBe(true);
    expect(isImagePath("/b.avif?v=2")).toBe(true);
    expect(isImagePath("./c.pdf")).toBe(false);
  });
});

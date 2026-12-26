import { describe, expect, it } from "vitest";
import { brokenLink, internalLinks } from "@/lib/internal-links";

describe("internalLinks", () => {
  it("finds markdown and JSX links, without hash or query, once each", () => {
    const source = [
      "See [the post](/blog/a-post#setup) and [again](/blog/a-post).",
      '<Figure src="/static/x.png" /> <a href="/about?tab=cv">About</a>',
      '<TextLink href={"/projects/coderunner"}>Project</TextLink>',
      '[titled](/papers/paper.pdf "The paper")',
    ].join("\n");
    // In source order; images (`src=`) are left to remarkImages, which already checks them.
    expect(internalLinks(source)).toEqual(["/blog/a-post", "/about", "/projects/coderunner", "/papers/paper.pdf"]);
  });

  it("skips external, protocol-relative, hash-only and relative links", () => {
    const source = "[x](https://example.com) [y](//cdn.example.com/a.js) [z](#section) [w](./image.png)";
    expect(internalLinks(source)).toEqual([]);
  });
});

describe("brokenLink", () => {
  const known = {
    routes: new Set(["/", "/about", "/blog", "/blog/a-post", "/feed.xml"]),
    publicFile: (path: string) => path === "/papers/paper.pdf",
  };

  it("accepts known routes (with or without a trailing slash) and public files", () => {
    expect(brokenLink("/", known)).toBeNull();
    expect(brokenLink("/blog/a-post/", known)).toBeNull();
    expect(brokenLink("/feed.xml", known)).toBeNull();
    expect(brokenLink("/papers/paper.pdf", known)).toBeNull();
  });

  it("reports unknown pages, missing files and language prefixes", () => {
    expect(brokenLink("/blog/a-typo", known)).toMatch(/matches no page/);
    expect(brokenLink("/papers/missing.pdf", known)).toMatch(/not in public/);
    expect(brokenLink("/en/about", known)).toMatch(/language prefix/);
  });
});

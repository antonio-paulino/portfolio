import { describe, expect, it } from "vitest";
import { absolutize, cdata, escapeXml } from "@/lib/feed";

describe("absolutize", () => {
  it("prefixes root-relative href and src with the origin", () => {
    expect(absolutize('<a href="/blog/x">x</a><img src="/static/a.png">', "https://site.pt")).toBe(
      '<a href="https://site.pt/blog/x">x</a><img src="https://site.pt/static/a.png">',
    );
  });

  it("leaves absolute, protocol-relative and fragment links alone", () => {
    const html = '<a href="https://x.dev">a</a><a href="//cdn.x">b</a><a href="#top">c</a>';
    expect(absolutize(html, "https://site.pt")).toBe(html);
  });
});

describe("cdata", () => {
  it("wraps content and splits a literal ]]>", () => {
    expect(cdata("a]]>b")).toBe("<![CDATA[a]]]]><![CDATA[>b]]>");
  });
});

describe("escapeXml", () => {
  it("escapes the five XML special characters", () => {
    expect(escapeXml(`<a href="x">Tom & Jerry's</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;");
  });
});

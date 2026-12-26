// JavaScript budget, after `npm run build`: for every prerendered page, the gzipped size
// of the scripts its HTML loads up front (`<script src>` in .next/server/app/**/*.html).
// Lazy chunks (MapLibre, Mermaid) are not counted, and this is what keeps them lazy: an
// import that pulls one into a page's first load pushes it over the budget. No dependencies.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";

/**
 * First-load JS per page, gzipped, in KB: about 10% above the heaviest page when it was
 * set (~303 KB, a blog post; React + Next ~60%, MUI icons + Emotion ~45 KB). Raise it on
 * purpose, never to silence a jump.
 */
const BUDGET_KB = 320;

const appDir = join(".next", "server", "app");
if (!existsSync(appDir)) {
  console.error("No build found: run `npm run build` first.");
  process.exit(1);
}

const pages = readdirSync(appDir, { recursive: true })
  .filter((file) => file.endsWith(".html") && /^(en|pt)([\\/]|\.html)/.test(file))
  .map((file) => join(appDir, file));

const gzipped = new Map();
const sizeOf = (src) => {
  if (!gzipped.has(src)) {
    const file = join(".next", src.replace(/^\/_next\//, "").split("?")[0]);
    gzipped.set(src, existsSync(file) ? gzipSync(readFileSync(file)).length : 0);
  }
  return gzipped.get(src);
};

const rows = pages.map((page) => {
  const html = readFileSync(page, "utf8");
  const scripts = new Set([...html.matchAll(/<script[^>]+src="(\/_next\/[^"]+\.js[^"]*)"/g)].map((m) => m[1]));
  const bytes = [...scripts].reduce((sum, src) => sum + sizeOf(src), 0);
  return { page: relative(appDir, page).replace(/\\/g, "/"), kb: bytes / 1024, scripts: scripts.size };
});

rows.sort((a, b) => b.kb - a.kb);
let failed = 0;
for (const { page, kb, scripts } of rows) {
  const over = kb > BUDGET_KB;
  if (over) failed++;
  console.log(`${over ? "OVER" : "ok  "} ${kb.toFixed(1).padStart(6)} KB  ${String(scripts).padStart(2)} scripts  ${page}`);
}
console.log(`\n${rows.length} pages, budget ${BUDGET_KB} KB gzipped first-load JS.`);
if (rows.length === 0) {
  console.error("No prerendered pages found.");
  process.exit(1);
}
if (failed > 0) {
  console.error(`${failed} page(s) over budget.`);
  process.exit(1);
}

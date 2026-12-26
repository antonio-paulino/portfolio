// Smoke test against the production build: starts `next start`, requests every route in
// every language and checks status codes, content types, the security headers and the
// language redirects. No dependencies.
// Usage: npm run build && npm run test:smoke
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const PORT = Number(process.env.SMOKE_PORT ?? 3100);
const BASE = `http://localhost:${PORT}`;

// Every post and project slug comes from the generated Velite output.
const posts = JSON.parse(readFileSync(".velite/posts.json", "utf8")).filter((post) => !post.draft);
const projects = JSON.parse(readFileSync(".velite/projects.json", "utf8"));

const locales = ["en", "pt"];

// Mirrors `localizedSegments` in src/i18n/locales.ts: the URL each language shows.
const segments = { en: {}, pt: { about: "sobre", projects: "projetos", travel: "viagens" } };
const url = (lang, path) => {
  const [, first, ...rest] = path.split("/");
  return `/${lang}/${[segments[lang][first] ?? first, ...rest].join("/")}`;
};

/** [path, expected status, expected content-type prefix, optional body pattern] */
const checks = [
  ...locales.flatMap((lang) => [
    [`/${lang}`, 200, "text/html", new RegExp(`<html lang="${lang === "pt" ? "pt-PT" : "en-US"}"`)],
    [url(lang, "/about"), 200, "text/html", new RegExp(`rel="canonical" href="[^"]*${url(lang, "/about")}"`)],
    [url(lang, "/projects"), 200, "text/html"],
    [`/${lang}/blog`, 200, "text/html", /hrefLang="x-default"/i],
    [url(lang, "/travel"), 200, "text/html"],
    [`/${lang}/travel/opengraph-image`, 200, "image/png"],
    // So is the signatures sandbox (app/[lang]/_sandbox).
    [`/${lang}/sandbox/signatures`, 404, "text/html"],
    ...posts.map((post) => [`/${lang}${post.permalink}`, 200, "text/html"]),
    ...projects.map((project) => [url(lang, project.permalink), 200, "text/html"]),
    ...projects.map((project) => [`/${lang}${project.permalink}/opengraph-image`, 200, "image/png"]),
    ...posts.map((post) => [`/${lang}${post.permalink}/opengraph-image`, 200, "image/png"]),
    [`/${lang}/opengraph-image`, 200, "image/png"],
    [`/${lang}/feed.xml`, 200, "application/rss+xml", new RegExp(`<language>${lang}-`)],
    // ⌘K list, fetched by the palette on first open.
    [`/${lang}/commands.json`, 200, "application/json", /^\[\{"id":"page:\/"/],
    // Unknown slug under a prerendered dynamic route: with Cache Components the static
    // shell has already been sent with 200 when notFound() runs, so Next renders the 404
    // UI in the stream and injects noindex (documented behaviour). Check for that instead.
    [`/${lang}/blog/this-post-does-not-exist`, 200, "text/html", /<meta name="robots" content="noindex"/],
    [url(lang, "/projects/this-project-does-not-exist"), 200, "text/html", /<meta name="robots" content="noindex"/],
  ]),
  ["/sitemap.xml", 200, "application/xml", /hreflang="pt"/],
  ["/robots.txt", 200, "text/plain", /Sitemap: /],
  ["/.well-known/security.txt", 200, "text/plain", /^Contact: mailto:.+\nExpires: \d{4}-12-31T/],
  ["/manifest.webmanifest", 200, "application/manifest+json"],
  ["/icon.svg", 200, "image/svg+xml"],
  ["/papers/beyond-the-fare.pdf", 200, "application/pdf"],
  // MapLibre's worker, copied to public/ by the build (module workers need a JS content type).
  ["/maplibre/maplibre-gl-worker.js", 200, "application/javascript"],
  // global-not-found: a real 404 for URLs that match no route.
  ["/en/this-page-does-not-exist", 404, "text/html", /lang="pt-PT"/],
];

/** Language redirects from `src/proxy.ts` (and the old feed URL): [path, request headers, status, location]. */
const redirects = [
  ["/", {}, 307, "/en"],
  ["/", { "accept-language": "pt-PT,pt;q=0.9,en;q=0.8" }, 307, "/pt"],
  ["/blog", { "accept-language": "pt-BR" }, 307, "/pt/blog"],
  ["/", { "accept-language": "fr-FR,de;q=0.8" }, 307, "/en"],
  ["/about", { "accept-language": "en-US", cookie: "lang=pt" }, 307, "/pt/sobre"],
  // A route folder's own URL redirects to the translated one.
  ["/pt/about", {}, 308, "/pt/sobre"],
  ["/pt/travel", {}, 308, "/pt/viagens"],
  [`/pt${projects[0].permalink}`, {}, 308, url("pt", projects[0].permalink)],
  ["/feed.xml", {}, 308, "/en/feed.xml"],
  // Projects moved from /work to /projects.
  ["/en/work", {}, 308, "/en/projects"],
  ["/pt/work", {}, 308, "/pt/projetos"],
  [`/en/work/${projects[0].slug}`, {}, 308, `/en/projects/${projects[0].slug}`],
  [`/pt/work/${projects[0].slug}`, {}, 308, `/pt/projetos/${projects[0].slug}`],
  // Projects taken off the site.
  ["/en/projects/sshclient", {}, 308, "/en/projects"],
  ["/pt/projetos/raspberry-pi-serial", {}, 308, "/pt/projetos"],
];

const requiredHeaders = [
  "content-security-policy",
  "x-content-type-options",
  "x-frame-options",
  "referrer-policy",
  "permissions-policy",
  "strict-transport-security",
  "cross-origin-opener-policy",
];

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  stdio: ["ignore", "pipe", "inherit"],
});

async function waitForServer(timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      await fetch(`${BASE}/en`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
  throw new Error(`next start did not answer on ${BASE} within ${timeoutMs / 1000}s`);
}

let failures = 0;
function report(label, problems) {
  if (problems.length) failures++;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${label}${problems.length ? ` — ${problems.join("; ")}` : ""}`);
}

try {
  await waitForServer();
  for (const [path, status, type, bodyPattern] of checks) {
    const response = await fetch(BASE + path, { redirect: "manual" });
    const contentType = response.headers.get("content-type") ?? "";
    const missing = requiredHeaders.filter((header) => !response.headers.has(header));
    const body = bodyPattern ? await response.text() : "";
    const problems = [
      response.status !== status && `status ${response.status} (expected ${status})`,
      !contentType.startsWith(type) && `content-type "${contentType}" (expected ${type})`,
      missing.length > 0 && `missing headers: ${missing.join(", ")}`,
      bodyPattern && !bodyPattern.test(body) && `body does not match ${bodyPattern}`,
    ].filter(Boolean);
    report(path, problems);
  }
  for (const [path, headers, status, location] of redirects) {
    const response = await fetch(BASE + path, { redirect: "manual", headers });
    const target = new URL(response.headers.get("location") ?? "", BASE).pathname;
    const problems = [
      response.status !== status && `status ${response.status} (expected ${status})`,
      target !== location && `location "${target}" (expected ${location})`,
    ].filter(Boolean);
    report(`${path} ${JSON.stringify(headers)}`, problems);
  }
  // The CSP report endpoint takes a POSTed report and answers 204, with nothing back.
  const cspReport = await fetch(`${BASE}/api/csp-report`, {
    method: "POST",
    headers: { "content-type": "application/csp-report" },
    body: JSON.stringify({ "csp-report": { "document-uri": `${BASE}/en`, "effective-directive": "script-src-elem", "blocked-uri": "https://smoke.test/x.js" } }),
  });
  report("POST /api/csp-report", cspReport.status === 204 ? [] : [`status ${cspReport.status} (expected 204)`]);
} finally {
  server.kill();
}

const total = checks.length + redirects.length + 1;
console.log(failures ? `\n${failures} of ${total} checks failed.` : `\nAll ${total} checks passed.`);
process.exit(failures ? 1 : 0);

import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { localizedSegments, localizePath, locales } from "./src/i18n/locales";

/** Each translated first segment (`/pt/sobre`) as `[locale, route folder, segment in the URL]`. */
const translatedSegments = Object.entries(localizedSegments).flatMap(([locale, map]) =>
  Object.entries(map).map(([folder, segment]) => [locale, folder, segment] as const),
);

/** Projects taken off the site: their old addresses go to the list. */
const retiredProjects = ["sshclient", "raspberry-pi-serial"];

const isDev = process.env.NODE_ENV === "development";

/*
 * Content-Security-Policy without nonces: every page is prerendered (Cache Components),
 * and a nonce would force dynamic rendering. Next's inline bootstrap scripts need
 * 'unsafe-inline' in script-src; Emotion (MUI icons) and Mermaid's SVG need it in
 * style-src. Everything else is locked to this origin, except the map's tiles and
 * fonts (OpenFreeMap, fetched by MapLibre and its same-origin worker). `eval` only in
 * dev (React's debugging); `ws:` only in dev (HMR). `script-src-attr 'none'` still blocks
 * inline event-handler attributes (`onclick="…"`), a common injection vector that React
 * never uses (it attaches listeners in JS).
 */
const mapTiles = "https://tiles.openfreemap.org";
// Cloudflare Turnstile on the /about contact form: its script, and the iframe it renders.
const turnstile = "https://challenges.cloudflare.com";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${turnstile}${isDev ? " 'unsafe-eval'" : ""}`,
  `frame-src ${turnstile}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${mapTiles}${isDev ? " ws:" : ""}`,
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Violations are POSTed to our own endpoint (src/app/api/csp-report) and logged:
  // `report-to` for the Reporting API, `report-uri` for browsers without it.
  "report-uri /api/csp-report",
  "report-to csp",
].join("; ");

/** Powerful features the site never uses, switched off for it and anything it embeds. */
const permissionsPolicy = ["camera", "microphone", "geolocation", "payment", "usb"]
  .map((feature) => `${feature}=()`)
  .join(", ");

const nextConfig: NextConfig = {
  // Build-time constant for the footer (prerendered pages can't read the clock).
  env: { BUILD_YEAR: String(new Date().getFullYear()) },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    optimizePackageImports: ["@mui/icons-material"],
    // `app/global-not-found.tsx`: the root layout is the `[lang]` segment, so URLs that
    // match no route need a 404 page of their own.
    globalNotFound: true,
  },
  // Pages are redirected to a language by `src/proxy.ts`; files (which it skips) are not.
  // Keep the pre-i18n feed URL working for existing subscribers.
  // Translated URLs (`localizedSegments` in src/i18n/locales.ts): the folder's own URL
  // (`/pt/about`, `/pt/projects/x`) redirects to the translated one, so each page has one
  // address. Image routes (`opengraph-image`) keep the folder's URL, as Next links them.
  async redirects() {
    return [
      { source: "/feed.xml", destination: "/en/feed.xml", permanent: true },
      // Projects used to live at /work: keep old links (and search results) working.
      ...locales.flatMap((locale) => [
        { source: `/${locale}/work`, destination: localizePath(locale, "/projects"), permanent: true },
        { source: `/${locale}/work/:slug`, destination: `${localizePath(locale, "/projects")}/:slug`, permanent: true },
        ...retiredProjects.map((slug) => ({
          source: `${localizePath(locale, "/projects")}/${slug}`,
          destination: localizePath(locale, "/projects"),
          permanent: true,
        })),
      ]),
      ...translatedSegments.flatMap(([locale, folder, segment]) => [
        { source: `/${locale}/${folder}`, destination: `/${locale}/${segment}`, permanent: true },
        {
          source: `/${locale}/${folder}/:slug((?!opengraph-image$)[^/]+)`,
          destination: `/${locale}/${segment}/:slug`,
          permanent: true,
        },
      ]),
    ];
  },
  // …and the translated URL is served by the folder's (prerendered) route.
  async rewrites() {
    return {
      beforeFiles: translatedSegments.flatMap(([locale, folder, segment]) => [
        { source: `/${locale}/${segment}`, destination: `/${locale}/${folder}` },
        { source: `/${locale}/${segment}/:path*`, destination: `/${locale}/${folder}/:path*` },
      ]),
      afterFiles: [],
      fallback: [],
    };
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Reporting-Endpoints", value: 'csp="/api/csp-report"' },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: permissionsPolicy },
          // HTTPS only for two years (browsers ignore it over plain http, so local runs are
          // unaffected). No `includeSubDomains`/`preload`: those commit every subdomain of a
          // domain that isn't chosen yet.
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          // A page opened from here (or that opens this site) gets no handle on this window.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default async function config(phase: string): Promise<NextConfig> {
  // Velite: in `next dev`, keep the content collections rebuilding on change.
  // `npm run dev` / `npm run build` already run `velite build` first, so builds
  // never depend on this watcher.
  if (phase === PHASE_DEVELOPMENT_SERVER && !process.env.VELITE_STARTED) {
    process.env.VELITE_STARTED = "1";
    const { build } = await import("velite");
    void build({ watch: true, clean: false });
  }
  return nextConfig;
}

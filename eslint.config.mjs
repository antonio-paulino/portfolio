import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated content and the visual reference project (never imported).
    ".velite/**",
    "_reference/**",
    // MapLibre's worker, copied from node_modules by scripts/copy-maplibre-worker.mjs.
    "public/maplibre/**",
    // Local Claude Code skills and settings (not part of the site, not in git).
    ".claude/**",
  ]),
]);

export default eslintConfig;

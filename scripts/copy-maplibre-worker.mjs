// Copies MapLibre's web worker to public/maplibre/ (git-ignored), so the map loads it from
// this origin: MapLibre resolves it next to its own module, which breaks once bundled.
// Runs before `next dev` / `next build` (package.json). `createMap()` points
// `setWorkerUrl()` at the copy. Served as .js so it gets a JavaScript content type.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/maplibre", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre/maplibre-gl-worker.js");

import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getImageMetadata, processAsset } from "velite";
import type { Resolve } from "./remark-images";

/**
 * Velite-only (imports `velite`): resolves the files an MDX body links to for `remarkImages`.
 * Relative paths are copied to `output` (Velite's own asset pipeline, hashed names); paths
 * starting with `/` are files in `public/`, read only to measure images.
 */
export function veliteResolver(output: { name: string; base: string }): Resolve {
  return async (url, from, isImage) => {
    if (!url.startsWith("/")) {
      const asset = await processAsset(url, from, output.name, output.base, isImage ? true : undefined);
      return typeof asset === "string" ? { src: asset } : asset;
    }
    const file = join(process.cwd(), "public", url.replace(/[?#].*$/, ""));
    if (!existsSync(file)) throw new Error(`${from}: image "${url}" is not in public/`);
    const metadata = await getImageMetadata(await readFile(file));
    if (!metadata) throw new Error(`${from}: "${url}" is not a readable image`);
    return { src: url, ...metadata };
  };
}

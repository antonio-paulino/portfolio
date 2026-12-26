import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests for pure logic (parsers, filters, content helpers). `@content` resolves to the
// generated Velite output, so run `npm run content` first on a fresh clone (CI does).
export default defineConfig({
  resolve: {
    alias: {
      "@content": fileURLToPath(new URL("./.velite", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});

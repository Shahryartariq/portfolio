import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Mining the whole timeline takes seconds when every test file runs at once.
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node", testTimeout: 20_000 },
});

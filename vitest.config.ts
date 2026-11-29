import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["lib/**/*.test.ts"],
    alias: {
      "@/": fileURLToPath(new URL("./", import.meta.url)),
      // Marks modules as server-only for Next; it has nothing to do in tests.
      "server-only": fileURLToPath(
        new URL("./lib/testing/empty.ts", import.meta.url),
      ),
    },
  },
});

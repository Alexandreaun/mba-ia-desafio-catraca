import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import { defineConfig } from "vitest/config";

// Tests run against the branch `_test` database, never the dev one.
const testEnv = loadEnv({ path: fileURLToPath(new URL(".env.test", import.meta.url)), override: true });

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    env: testEnv.parsed ?? {},
    include: ["src/**/*.spec.ts", "prisma/**/*.spec.ts"],
    fileParallelism: false,
  },
});

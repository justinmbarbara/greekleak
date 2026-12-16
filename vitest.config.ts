import { defineConfig } from "vitest/config";
import path from "node:path";

const integration = Boolean(process.env.TEST_DATABASE_URL);

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src"), "server-only": path.resolve(__dirname, "tests/stubs/empty.ts") } },
  test: {
    include: integration ? ["tests/unit/**/*.test.ts", "tests/integration/**/*.test.ts"] : ["tests/unit/**/*.test.ts"],
    globalSetup: integration ? ["tests/integration/setup.ts"] : [],
    environment: "node",
    env: integration ? { DATABASE_URL: process.env.TEST_DATABASE_URL!, APP_ENV: "test" } : { APP_ENV: "test" },
    testTimeout: 30_000,
    fileParallelism: false,
  },
});

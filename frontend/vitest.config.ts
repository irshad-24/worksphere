import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      "@": fileURLToPath(
        new URL("./src", import.meta.url)
      ),
    },
  },

  test: {
    environment: "jsdom",

    globals: true,

    setupFiles: ["./src/tests/setup.ts"],

    include: [
      "src/**/*.test.ts",
      "src/**/*.test.tsx",
    ],

    clearMocks: true,

    restoreMocks: true,

    coverage: {
      provider: "v8",

      reporter: [
        "text",
        "html",
        "json-summary",
        "lcov",
      ],

      reportsDirectory: "./coverage",

      include: [
        "src/lib/**/*.ts",
        "src/validators/**/*.ts",
        "src/features/**/*.{ts,tsx}",
        "src/hooks/**/*.ts",
        "src/services/**/*.ts",
        "src/store/**/*.ts",
        "src/providers/**/*.tsx",
      ],

      exclude: [
        "**/*.test.ts",
        "**/*.test.tsx",
        "**/*.d.ts",
      ],
    },
  },
});
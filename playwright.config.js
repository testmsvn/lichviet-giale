import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  timeout: 30000,
  use: { baseURL: "http://127.0.0.1:4173", serviceWorkers: "allow" },
  webServer: {
    command: "npm run build && node tests/backend/browser-server.mjs",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
  },
  reporter: "list",
});

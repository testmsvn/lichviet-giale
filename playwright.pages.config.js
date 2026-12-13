import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/pages",
  testMatch: "*.pw.js",
  timeout: 30000,
  use: { baseURL: "http://127.0.0.1:4180", serviceWorkers: "allow" },
  webServer: {
    command:
      "npm run build:pages && PAGES_BASE_PATH=/ PAGES_OUTPUT_DIR=dist-pages-root npm run build:pages && node tests/pages/static-server.mjs",
    url: "http://127.0.0.1:4180/lichviet-giale/",
    reuseExistingServer: false,
  },
  reporter: "list",
});

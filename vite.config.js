import { defineConfig } from "vite";
export default defineConfig({
  root: "public",
  publicDir: false,
  build: { outDir: "../dist" },
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: true,
    headers: { "Referrer-Policy": "no-referrer" },
    proxy: { "/api": "http://127.0.0.1:3001", "/s": "http://127.0.0.1:3001" },
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
    allowedHosts: true,
    headers: { "Referrer-Policy": "no-referrer" },
    proxy: { "/api": "http://127.0.0.1:3001", "/s": "http://127.0.0.1:3001" },
  },
});

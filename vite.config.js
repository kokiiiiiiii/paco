import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = dirname(fileURLToPath(import.meta.url));

// デプロイのたびに sw.js の CACHE_NAME を一意な値に差し替え、
// Service Worker のキャッシュを確実に更新させる。
function swCacheBusterPlugin() {
  return {
    name: "sw-cache-buster",
    closeBundle() {
      const swPath = resolve(__dirname, "dist/sw.js");
      const buildId = Date.now().toString(36);
      const sw = readFileSync(swPath, "utf-8").replace("__BUILD_ID__", buildId);
      writeFileSync(swPath, sw);
    },
  };
}

export default defineConfig({
  base: "/paco/",
  plugins: [react(), swCacheBusterPlugin()],
});

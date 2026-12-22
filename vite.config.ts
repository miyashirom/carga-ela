import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function collectFiles(dir: string, root: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, root));
    } else if (entry.name !== "sw.js") {
      const rel = path.relative(root, full).split(path.sep).join("/");
      results.push(`./${rel}`);
    }
  }
  return results;
}

function offlinePwaPlugin(): Plugin {
  return {
    name: "offline-pwa-sw",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, "dist");
      if (!fs.existsSync(distDir)) return;
      const assets = ["./", ...collectFiles(distDir, distDir)];
      const version = `carga-ela-${Date.now()}`;
      const swSource = `const CACHE_NAME = ${JSON.stringify(version)};
const PRECACHE_ASSETS = ${JSON.stringify(assets, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", clone));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
`;
      fs.writeFileSync(path.join(distDir, "sw.js"), swSource, "utf8");
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), offlinePwaPlugin()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
});

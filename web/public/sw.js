// Keeps the two field pages and the application files usable without a connection.
const FILES = "ilac-files";
const PAGES = "ilac-pages"; // holds signed-in pages, so it is cleared on sign-in and role switch
const OFFLINE_PAGES = ["/field-capture", "/sync-and-reconciliation"];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/") || url.pathname.startsWith("/sites/") || url.pathname === "/_next/image") {
    event.respondWith(caches.open(FILES).then(async (cache) => {
      const hit = await cache.match(request);
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    }));
    return;
  }
  if (request.mode !== "navigate") return;
  if (url.pathname === "/signin") { event.waitUntil(caches.delete(PAGES)); return; }
  if (!OFFLINE_PAGES.includes(url.pathname)) return;
  // Newest page when connected; the saved copy when not.
  event.respondWith((async () => {
    const cache = await caches.open(PAGES);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) await cache.put(url.pathname, response.clone());
      return response;
    } catch (error) {
      return (await cache.match(url.pathname)) ?? Promise.reject(error);
    }
  })());
});

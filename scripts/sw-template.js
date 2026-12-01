// Service Worker für Sternenpfad — wird von scripts/build-sw.mjs befüllt.
//
// Strategie:
//   - Beim Installieren: alle App-Dateien und Bild-Atlanten in den Cache.
//   - Seiten (Navigation): erst Netz, sonst Cache — so kommen Updates schnell an.
//   - Alles andere: erst Cache, sonst Netz (und dann merken).

const VERSION = "__VERSION__";
const CACHE = `sternenpfad-${VERSION}`;
const PRECACHE = __PRECACHE__;
const ART = __ART__;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(PRECACHE);
      // Bilder liegen auf einem fremden Server: „no-cors" ergibt eine undurchsichtige
      // Antwort, die der Browser trotzdem als Hintergrundbild anzeigen kann.
      await Promise.all(
        ART.map(async (url) => {
          try {
            const res = await fetch(url, { mode: "no-cors" });
            await cache.put(url, res);
          } catch {
            // offline beim Installieren — dann eben beim nächsten Mal
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

// Next exports directory routes with a final slash. The incoming URL and its
// search parameters stay intact for the client that selects the child or task.
async function cachedPage(cache, req) {
  const direct = await cache.match(req, { ignoreSearch: true });
  if (direct?.ok) return direct;
  const url = new URL(req.url);
  if (!url.pathname.endsWith("/")) {
    url.pathname += "/";
    url.search = "";
    const directory = await cache.match(url.href);
    if (directory?.ok) return directory;
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.status >= 500) {
            const cache = await caches.open(CACHE);
            return (await cachedPage(cache, req)) || res;
          }
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {}));
          }
          return res;
        } catch {
          const cache = await caches.open(CACHE);
          const cached = (await cachedPage(cache, req)) || (await cache.match("/"));
          return cached || Response.error();
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok || res.type === "opaque") {
          const cache = await caches.open(CACHE);
          cache.put(req, res.clone());
        }
        return res;
      } catch {
        return Response.error();
      }
    })(),
  );
});

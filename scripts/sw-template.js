// Service Worker für Sternenpfad — wird von scripts/build-sw.mjs befüllt.
//
// Strategie:
//   - Beim Installieren: alle App-Dateien und Bild-Atlanten in den Cache.
//   - Sprachdateien: erst danach, in kleinen Gruppen, wenn die Seite darum bittet.
//     Eigener Cache, der App-Updates überlebt, solange die Aufnahmen gleich bleiben.
//   - Seiten (Navigation): erst Netz, sonst Cache — so kommen Updates schnell an.
//     Antwortet das Netz nicht rechtzeitig, öffnet die gespeicherte Seite.
//   - Alles andere: erst Cache, sonst Netz (und dann merken).

const VERSION = "__VERSION__";
const CACHE = `sternenpfad-${VERSION}`;
const PRECACHE = __PRECACHE__;
const ART = __ART__;
const VOICE = __VOICE__;
const VOICE_CACHE = "sternenpfad-stimme-__VOICE_VERSION__";
/** So viele Sprachdateien laden gleichzeitig. */
const VOICE_BATCH = 4;
/** So lange (ms) darf das Netz eine gespeicherte Seite aufhalten. */
const PAGE_WAIT = 2500;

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
      for (const key of await caches.keys()) if (key !== CACHE && key !== VOICE_CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

let voiceRun = null;

/** Fehlende Sprachdateien nachladen. Bricht das Netz ab, geht es beim nächsten Start dort weiter. */
async function loadVoice() {
  const cache = await caches.open(VOICE_CACHE);
  const have = new Set((await cache.keys()).map((req) => new URL(req.url).pathname));
  const missing = VOICE.filter((url) => !have.has(url));
  for (let i = 0; i < missing.length; i += VOICE_BATCH) await cache.addAll(missing.slice(i, i + VOICE_BATCH));
}

self.addEventListener("message", (event) => {
  if (event.data !== "load-voice") return;
  voiceRun ??= loadVoice()
    .catch(() => {})
    .finally(() => {
      voiceRun = null;
    });
  event.waitUntil(voiceRun);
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
        const cache = await caches.open(CACHE);
        const network = fetch(req);
        let timer;
        try {
          const late = new Promise((resolve) => {
            timer = setTimeout(resolve, PAGE_WAIT);
          });
          let res = await Promise.race([network, late]);
          if (!res) {
            // Schwaches WLAN: nicht endlos warten. Ohne gespeicherte Seite bleibt nur das Netz.
            const page = await cachedPage(cache, req);
            if (page) {
              network.catch(() => {});
              return page;
            }
            res = await network;
          }
          if (res.status >= 500) return (await cachedPage(cache, req)) || res;
          if (res.ok) event.waitUntil(cache.put(req, res.clone()).catch(() => {}));
          return res;
        } catch {
          return (await cachedPage(cache, req)) || (await cache.match("/")) || Response.error();
        } finally {
          clearTimeout(timer);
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
        // Teilstücke (206, bei Ton üblich) lassen sich nicht speichern.
        if (res.status === 200 || res.type === "opaque") {
          const voice = VOICE.includes(new URL(req.url).pathname);
          const copy = res.clone();
          event.waitUntil(caches.open(voice ? VOICE_CACHE : CACHE).then((cache) => cache.put(req, copy)).catch(() => {}));
        }
        return res;
      } catch {
        return Response.error();
      }
    })(),
  );
});

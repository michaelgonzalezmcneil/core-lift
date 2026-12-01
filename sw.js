const CACHE = "core-lift-shell-v8";
const SHELL = ["./", "./index.html", "./lens.css", "./passive.mjs", "./manual.html", "./lift.mjs", "./session.mjs", "./movements.mjs", "./library.mjs", "./library-art.mjs", "./anatomy.mjs", "./muscle-map.mjs", "./lookup.mjs", "./reference.mjs", "./simulation.html"];
const urls = new Set(SHELL.map((path) => new URL(path, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith("core-lift-shell-") && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.mode === "navigate") url.search = "";
  if (request.method !== "GET" || !urls.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    if (request.mode === "navigate") {
      return fetch(request).catch(() => cache.match(url.href));
    }
    const cached = await cache.match(request);
    return cached ?? fetch(request);
  }));
});

const CACHE_PREFIX = "wallpect-";
// The build injects the hashed JS and CSS names so the very first reload can be offline.
const assets = self.shellAssets ?? [];
const CACHE = `${CACHE_PREFIX}v5-${assets.join("-")}`;
const SHELL = [
  "/",
  "/wallpect.png",
  "/assets/sample-aurora-wallpaper.png",
  "/THIRD_PARTY_NOTICES.txt",
  ...assets,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
              .map((key) => caches.delete(key)),
          ),
        ),
      self.clients.claim(),
    ]),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(
        async () => (await caches.match("/", { cacheName: CACHE })) ?? Response.error(),
      ),
    );
    return;
  }
  if (url.search || !SHELL.includes(url.pathname)) return;
  // Match the same path-only request used by addAll, including on Vary: Origin hosts.
  event.respondWith(
    caches
      .match(url.pathname, { cacheName: CACHE })
      .then((response) => response ?? fetch(event.request)),
  );
});

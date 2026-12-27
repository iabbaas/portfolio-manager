/* Offline app-shell service worker for «مدیریت دارایی» (static PWA).
 * Shell assets are served cache-first (with silent background refresh);
 * external market APIs are never intercepted or cached. */
const CACHE_NAME = "darayi-shell-v1";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./fonts/Vazirmatn-Regular.ttf",
  "./fonts/Vazirmatn-Medium.ttf",
  "./fonts/Vazirmatn-SemiBold.ttf",
  "./fonts/Vazirmatn-Bold.ttf",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  // External requests (nerkhara.com, data-api.binance.vision, api.coingecko.com, ...):
  // leave untouched so they go straight to the network.
  if (url.origin !== self.location.origin) return;

  // Same-origin shell assets: cache-first, then network, then cached index fallback.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const networkUpdate = fetch(req).then(res => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => null);

      if (cached) {
        // Refresh the cached copy silently in the background.
        event.waitUntil(networkUpdate.catch(() => {}));
        return cached;
      }
      return networkUpdate.then(res => {
        if (res) return res;
        if (req.mode === "navigate") {
          return caches.match("./index.html").then(fallback => fallback || Response.error());
        }
        return Response.error();
      });
    })
  );
});

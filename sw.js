/* Offline app-shell service worker for «مدیریت دارایی» (static PWA).
 * HTML document is network-first (with cache fallback offline) so updates show
 * up immediately; other shell assets are cache-first with background refresh.
 * External market APIs are never intercepted or cached. */
const CACHE_NAME = "darayi-shell-v10";
const SHELL_ASSETS = [
  "./",
  "./index.html?v=4",
  "./manifest.json",
  "./fonts/Vazirmatn-Regular.ttf",
  "./fonts/Vazirmatn-Medium.ttf",
  "./fonts/Vazirmatn-SemiBold.ttf",
  "./fonts/Vazirmatn-Bold.ttf",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/assets/gold-18k.svg",
  "./icons/assets/gold-24k.svg",
  "./icons/assets/gold-mesghal.svg",
  "./icons/assets/coin-emami.svg",
  "./icons/assets/coin-bahar-azadi.svg",
  "./icons/assets/coin-half.svg",
  "./icons/assets/coin-quarter.svg",
  "./icons/assets/coin-gram.svg",
  "./icons/assets/silver-999.svg",
  "./icons/assets/xau.svg",
  "./icons/assets/xag.svg",
  "./icons/assets/usd.svg",
  "./icons/assets/usdt.svg",
  "./icons/assets/eur.svg",
  "./icons/assets/gbp.svg",
  "./icons/assets/aed.svg",
  "./icons/assets/cad.svg",
  "./icons/assets/aud.svg",
  "./icons/assets/chf.svg",
  "./icons/assets/try.svg",
  "./icons/assets/cny.svg",
  "./icons/assets/kwd.svg",
  "./icons/assets/sar.svg",
  "./icons/assets/qar.svg",
  "./icons/assets/omr.svg",
  "./icons/assets/jpy.svg",
  "./icons/assets/btc.svg",
  "./icons/assets/eth.svg",
  "./icons/assets/sol.svg",
  "./icons/assets/bnb.svg",
  "./icons/assets/xrp.svg",
  "./icons/assets/ton.svg",
  "./icons/assets/paxg.svg",
  "./icons/assets/trx.svg",
  "./icons/assets/doge.svg",
  "./icons/assets/ada.svg",
  "./icons/assets/dot.svg",
  "./icons/assets/ltc.svg",
  "./icons/assets/bch.svg",
  "./icons/assets/irt.svg"
];
const INDEX_URL = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_ASSETS.map(u => new Request(u, { cache: "reload" }))))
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
  // External requests: leave untouched so they go straight to the network.
  if (url.origin !== self.location.origin) return;

  const isDoc = req.mode === "navigate" || req.destination === "document" ||
    url.pathname === "/portfolio-manager/" || url.pathname.endsWith("/index.html");

  if (isDoc) {
    // Network-first for the app document (bypass HTTP cache), fall back to cache offline.
    event.respondWith(
      fetch(req, { cache: "no-cache" }).then(res => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(INDEX_URL, copy)).catch(() => {});
        }
        return res;
      }).catch(() =>
        caches.match(INDEX_URL, { ignoreSearch: true }).then(cached => cached || Response.error())
      )
    );
    return;
  }

  // Other same-origin shell assets: cache-first, refresh silently in background.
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
        event.waitUntil(networkUpdate.catch(() => {}));
        return cached;
      }
      return networkUpdate.then(res => res || Response.error());
    })
  );
});

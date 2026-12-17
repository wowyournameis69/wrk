// WRK service worker: makes the app open instantly and work with no signal at the gym.
// Bump VERSION whenever you change any file so phones pick up the update.
const VERSION = "wrk-v11";
const FILES = ["./", "index.html", "styles.css", "app.js", "data.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/logo.png", "icons/wrk-mark.png", "lock.js", "icons/ui/bell.png", "icons/ui/bolt.png", "icons/ui/brain.png", "icons/ui/check.png", "icons/ui/down.png", "icons/ui/eyes.png", "icons/ui/eyes2.png", "icons/ui/focus.png", "icons/ui/scales.png", "icons/ui/shout.png", "icons/ui/thumbs.png", "icons/ui/thumbs2.png", "icons/ui/up.png", "icons/ui/victory.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates show up), fall back to cache when offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // "no-cache" = always ask the server for the newest file (cheap if unchanged), so updates show up right away
    fetch(new Request(e.request.url, { cache: "no-cache", credentials: "same-origin" }))
      .then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html")))
  );
});

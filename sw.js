// 離線快取。改版時把 VERSION 加一，手機下次打開就會換成新版。
const VERSION = "ci-2.6.0";
const FILES = ["./", "index.html", "icon-192.png", "icon-512.png", "style.css", "app.js", "data.js", "art.js", "characters.js", "assetsPack.js", "dressup.js", "pages2.js", "travel.js", "drive.js", "weather.js", "questions.js", "config.js", "manifest.json", "icon.svg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// 程式檔：先抓網路上的新版，抓不到才用快取；Supabase 的請求一律不攔截
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
});

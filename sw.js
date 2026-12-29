// 離線快取。改版時把 VERSION 加一，手機下次打開就會換成新版。
const VERSION = "ci-2.23.1";
const PHOTOS = "ci-photos"; // 看過的照片存這裡，改版也不會清掉
const FILES = ["./", "index.html", "icon-192.png", "icon-512.png", "style.css", "app.js", "data.js", "cny-date.js", "art.js", "characters.js", "assetsPack.js", "dressup.js", "pages2.js", "travel.js", "drive.js", "weather.js", "sound.js", "companions.js", "ledger.js", "ride.js", "house.js", "cards.js", "push.js", "questions.js", "config.js", "manifest.json", "icon-maskable-512.png", "favicon-48.png", "apple-touch-icon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== PHOTOS).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// 程式檔：先抓網路上的新版，抓不到才用快取；Supabase 的請求一律不攔截
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // 小島的照片（Supabase 預覽圖）：看過一次就存在手機，之後直接用，不再耗流量
  if (e.request.method === "GET" && url.pathname.includes("/storage/v1/object/sign/snaps/")) {
    const key = url.origin + url.pathname;
    e.respondWith(caches.open(PHOTOS).then(async (c) => {
      const hit = await c.match(key);
      if (hit) return hit;
      const r = await fetch(url.href, { mode: "cors", credentials: "omit" });
      if (r.ok) {
        await c.put(key, r.clone());
        c.keys().then((ks) => { if (ks.length > 600) ks.slice(0, ks.length - 600).forEach((k) => c.delete(k)); });
      }
      return r;
    }).catch(() => fetch(e.request)));
    return;
  }
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
});

// ---------- 推播通知 ----------
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: "雙人小島", body: e.data?.text() || "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "雙人小島", {
    body: d.body || "", tag: d.tag || "island", renotify: true, icon: "icon-192.png", badge: "icon-192.png",
    vibrate: [80, 40, 80], data: { url: d.url || "./" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL(e.notification.data?.url || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow(target);
  }));
});

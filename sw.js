const CACHE = "dokases-v8";
const SDK = "https://www.gstatic.com/firebasejs/12.0.0/firebase-";
const FILES = ["./", "index.html", "tuition.html", "malipo.html", "matumizi.html", "mahudhurio.html", "watumishi.html", "ratiba.html", "nyumbani.html", "usaidizi.html", "nav.js", "ada.js", "manifest.json", "icon-192.png",
  SDK + "app.js", SDK + "auth.js", SDK + "firestore.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", e => {
  const url = e.request.url;
  const own = url.startsWith(self.registration.scope);
  if (e.request.method !== "GET" || (!own && !url.startsWith(SDK))) return;
  const network = () => fetch(e.request).then(res => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(own
    ? network().catch(saved)
    : saved().then(r => r || network()));
});
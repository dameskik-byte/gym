// Keeps the app opening without signal: answer from the saved copy, refresh that copy in the background.
var CACHE = 'gym-v1';
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'manifest.webmanifest', 'icon-180.png']); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, {ignoreSearch: true}).then(function (hit) {
      var fresh = fetch(e.request).then(function (r) {
        if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
        return r;
      });
      if (hit) { fresh.catch(function () {}); return hit; }
      return fresh;
    });
  }));
});

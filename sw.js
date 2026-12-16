// Newest version when there is signal, the saved copy when there is none or the network is slow.
var CACHE = 'gym-v2';
var WAIT = 2500;                                   // ms to wait for the network before the saved copy answers
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(['./', 'manifest.webmanifest', 'icon-180.png'].map(function (u) {
      var url = new URL(u, self.registration.scope).href;
      return fetch(url, {cache: 'reload'}).then(function (r) { if (r.ok) return c.put(url, r); });
    }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || e.request.url.indexOf(self.registration.scope) !== 0) return;
  var key = e.request.url.split('#')[0].split('?')[0];   // one saved copy per file, whatever the link carries
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      var fresh = fetch(e.request, {cache: 'no-cache'}).then(function (r) {
        if (r && r.ok) c.put(key, r.clone());
        return r;
      });
      if (!hit) return fresh;
      var net = fresh.then(function (r) { return r && r.ok ? r : hit; }, function () { return hit; });
      var late = new Promise(function (done) { setTimeout(function () { done(hit); }, WAIT); });
      return Promise.race([net, late]);
    });
  }));
});

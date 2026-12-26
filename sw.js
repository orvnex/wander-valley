// Wander Valley service worker — install support only.
// The game is a single large HTML file; it is NOT cached here so
// players always get the latest version from the network.
self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  // Network-only: pass every request straight through.
  event.respondWith(fetch(event.request));
});

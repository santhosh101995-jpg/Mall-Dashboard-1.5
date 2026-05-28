// M3M Mall Intelligence — minimal service worker
// Caches app shell on install, serves from cache when offline.
const CACHE_VERSION = 'm3m-v1';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Don't cache the Google Sheet — always fetch live (with offline fallback to last good)
  if (req.url.includes('docs.google.com') || req.url.includes('googleusercontent.com')) {
    event.respondWith(
      fetch(req).then(resp => {
        if (resp.ok) {
          const respClone = resp.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, respClone));
        }
        return resp;
      }).catch(() => caches.match(req))
    );
    return;
  }
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(resp => {
        const respClone = resp.clone();
        caches.open(CACHE_VERSION).then(c => c.put(req, respClone));
        return resp;
      }).catch(() => caches.match(req).then(r => r || caches.match('/')))
    );
  } else {
    event.respondWith(
      caches.match(req).then(cached => cached || fetch(req).then(resp => {
        if (resp.ok && req.method === 'GET') {
          const respClone = resp.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, respClone));
        }
        return resp;
      }))
    );
  }
});

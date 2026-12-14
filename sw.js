// Nexus Code Studio service worker (same logic as the embedded copy in index.html)
const C = 'nexus-v4'; // bump this to invalidate old caches
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { // network-first, offline fallback
    e.respondWith(fetch(r).then(x => { const y = x.clone(); caches.open(C).then(c => c.put('./', y)); return x; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); } return x; })));
});

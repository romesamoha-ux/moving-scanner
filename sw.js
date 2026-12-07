const CACHE = 'mp-v8-cache';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./scanner.html')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate' || e.request.url.includes('scanner.html')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request).then(res => res || caches.match('./scanner.html')))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(res => res || fetch(e.request)));
});

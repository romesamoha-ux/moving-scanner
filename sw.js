const V = 'mp-v8';
const CORE = ['./', 'scanner.html', 'manifest.json'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c =>
    Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))
  ));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-store' });
      if (r && (r.ok || r.type === 'opaque')) {
        const c = await caches.open(V);
        c.put(e.request, r.clone());
      }
      return r;
    } catch (err) {
      const c = await caches.match(e.request, { ignoreSearch: true });
      if (c) return c;
      throw err;
    }
  })());
});

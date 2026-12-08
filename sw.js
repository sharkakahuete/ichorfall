// Ichorfall offline (2026-11-30): the public page keeps what it has loaded, so the game opens and plays without a
// network once visited (the co-op still needs one). The page itself is asked to the network first (a new version is
// seen at once); the hashed scripts never change (cache first); the art and sounds are served from the cache and
// refreshed behind (stale while revalidate). Nothing is fetched ahead: the cache fills as the game loads its files.
const CACHE = 'ichorfall-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const page = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (page) {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put(req, c)); return r; }).catch(() => caches.match(req).then((r) => r || caches.match('./'))));
    return;
  }
  const hashed = /\/assets\/[^/]+-[A-Za-z0-9_-]{8}\.(js|css)$/.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async (k) => {
    const hit = await k.match(req);
    const net = fetch(req).then((r) => { if (r.ok) k.put(req, r.clone()); return r; });
    if (hit) { if (!hashed) net.catch(() => {}); return hit; }
    return net;
  }));
});

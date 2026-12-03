/* Sri Lalitha Peetam service worker. Built by vite.config.ts (pwaServiceWorker), which fills
 * in the build version and the list of JS/CSS files to precache.
 *
 *   /api/*, /version.json  → network only (live data, never cached)
 *   page navigations       → network first, cached app shell when offline
 *   /assets/* (hashed)     → cache first (files never change)
 *   images, icons, fonts   → stale-while-revalidate
 */
const VERSION = __SW_VERSION__;
const PRECACHE = __SW_PRECACHE__;
const SHELL = `lp-shell-${VERSION}`;
const RUNTIME = 'lp-runtime';
const RUNTIME_MAX = 150;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((c) => c.addAll(['/', ...PRECACHE]))
      .catch(() => { /* a missing file must not block install */ }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('lp-shell-') && k !== SHELL).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// The page asks a waiting worker to take over (see src/pwa.ts).
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - RUNTIME_MAX; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: cache so the UI keeps its fonts offline.
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== self.location.origin && !isFont) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/version.json' || url.pathname === '/sw.js') return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) { const c = await caches.open(SHELL); c.put('/', res.clone()); }
        return res;
      } catch {
        return (await caches.match('/', { cacheName: SHELL })) || (await caches.match('/')) || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith('/assets/') && /\.(js|css)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) { const c = await caches.open(SHELL); c.put(req, res.clone()); }
      return res;
    })());
    return;
  }

  if (isFont || req.destination === 'image' || req.destination === 'font' || url.pathname.startsWith('/icons/')) {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME);
      const hit = await cache.match(req);
      const net = fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') { cache.put(req, res.clone()).then(() => trim(cache)); }
        return res;
      }).catch(() => hit || Response.error());
      return hit || net;
    })());
  }
});

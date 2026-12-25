/* First Eat service worker: makes the site installable and shows a friendly page when offline.
   Orders and all /api calls always go straight to the internet (never cached). */
const VERSION = 'first-eat-v1';
const CORE = ['./', 'offline.html', 'logo.png', 'icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/')) return;                                   // orders, login, live data: never cached
  if (/\/(partner|admin)(\.html)?\/?$/.test(url.pathname)) return;              // restaurant and admin pages: normal browser behaviour
  const isPage = req.mode === 'navigate';
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)).catch(() => {}); }
    return res;
  }).catch(async () => {
    const hit = await caches.match(req, { ignoreSearch: isPage });
    if (hit) return hit;
    if (isPage) return (await caches.match('offline.html')) || (await caches.match('./')) || Response.error();
    return Response.error();
  }));
});

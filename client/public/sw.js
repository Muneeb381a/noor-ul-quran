/* NoorulQuran service worker: the app and the Quran text stay usable offline */
const SHELL = 'nq-shell-dev'; // the build stamps a version here
const QURAN = 'nq-quran'; // kept across app updates; also filled by the offline download
const FONTS = 'nq-fonts';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // the build writes this list, so every page's code is available offline
    const files = await fetch('/precache.json', { cache: 'no-store' }).then((r) => r.json());
    await cache.addAll(files);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => ![SHELL, QURAN, FONTS].includes(n)).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  // Vary headers differ between the download and the page's own request
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
  return response;
}

async function page(request) {
  try {
    return await fetch(request);
  } catch {
    return (await caches.match('/index.html')) || Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(request, FONTS));
  } else if (url.hostname === 'api.alquran.cloud' || url.hostname === 'api.quran.com') {
    // searches are not worth keeping
    if (!url.pathname.startsWith('/v1/search/')) event.respondWith(cacheFirst(request, QURAN));
  } else if (url.origin === self.location.origin && !url.pathname.startsWith('/api/')) {
    // account data under /api is never cached
    event.respondWith(request.mode === 'navigate' ? page(request) : cacheFirst(request, SHELL));
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const found = open.find((c) => c.url === url);
    return found ? found.focus() : self.clients.openWindow(url);
  })());
});

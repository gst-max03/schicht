const APP_PREFIX = 'praxiszeit-offline-';
const CACHE_NAME = `${APP_PREFIX}v1.5`; // Bei jedem Update hochzählen!

const CACHE_URLS = [
  '/schicht/praxiszeit/',
  '/schicht/praxiszeit/index.html',
  '/schicht/praxiszeit/manifest.json',
  '/schicht/praxiszeit/icon.png',
  'https://cdn.tailwindcss.com'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.startsWith(APP_PREFIX) && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isTailwind = url.hostname === 'cdn.tailwindcss.com';

  if (!isTailwind) {
    if (url.origin !== location.origin) return;
    if (!url.pathname.startsWith('/schicht/praxiszeit/')) return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (!response || response.status !== 200 || (response.type !== 'basic' && response.type !== 'cors')) {
          return response;
        }
        const resClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

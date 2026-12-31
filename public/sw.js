const CACHE_NAME = 'mendeleev-works-v66';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json?v=64bit',
  '/apple-touch-icon.png?v=64bit',
  '/icon-192.png?v=64bit',
  '/icon-512.png?v=64bit',
  '/favicon-64.png?v=64bit',
  '/sprites/rigs-sheet.png?v=px2',
  '/sprites/elements-sheet.png?v=px2',
  '/sprites/hud-icons.png?v=px3',
  '/sprites/tab-icons.png?v=px1',
  '/sprites/utility-icons.png?v=px6',
  '/sprites/compounds-sheet.png?v=px5',
  '/sprites/landmarks-sheet.png?v=px5',
  '/sprites/skyline-base.png?v=px5',
  '/sprites/skyline-layers.png?v=px5',
  '/sprites/megaproject-icons.png?v=px1',
  '/sprites/skyline-megaprojects.png?v=px1',
  '/sprites/period8-sheet.png?v=px1',
  '/sprites/trophies-sheet.png?v=px1',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for HTML navigations so deploys update smoothly, with offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Cache-first with background refresh for hashed JS/CSS/SVG assets
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

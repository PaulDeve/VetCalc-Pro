/**
 * VetCalc Pro — Service Worker
 * Cachea el shell de la app para que funcione 100% sin conexión
 * después de la primera carga.
 */
const CACHE_NAME = 'vetcalc-pro-v2.0.0';
const URLS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/variables.css',
  './css/themes.css',
  './css/base.css',
  './css/layout.css',
  './css/components.css',
  './css/animations.css',
  './css/responsive.css',
  './css/styles.css',
  './js/utils.js',
  './js/data.js',
  './js/storage.js',
  './js/toast.js',
  './js/modal.js',
  './js/settings.js',
  './js/calculator.js',
  './js/vaccines.js',
  './js/history.js',
  './js/home.js',
  './js/stats.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(URLS_TO_CACHE))
      .then(() => self.skipWaiting())
      .catch(() => { /* continuar aunque falle algún recurso */ })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});

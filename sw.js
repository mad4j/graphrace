const CACHE_PREFIX = 'graphrace-';
const CACHE_VERSION = 'v2'; // bump on every release: the worker is cache-first
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
// Relative to this file, so the app works under any base path
const urlsToCache = [
  './',
  './index.html',
  './css/styles.css',
  './js/position.js',
  './js/step.js',
  './js/car.js',
  './js/circuit.js',
  './js/player.js',
  './js/game.js',
  './js/main.js',
  './manifest.json'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        // Bypass the HTTP cache so a new version never stores stale files
        return cache.addAll(urlsToCache.map((url) => new Request(url, { cache: 'reload' })));
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // The origin may be shared with other apps (e.g. <user>.github.io)
          if (cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

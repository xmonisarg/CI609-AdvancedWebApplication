const CACHE = 'mind-app-v1'; // bump this on every deploy
const APP_SHELL = [
  './',
  './index.html',
  './css/index.css',
  './js/app.js',
  './js/encryption.js',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Weather: never cache; return JSON your getWeather() already understands
  if (url.pathname.endsWith('/weather.php')) {
    event.respondWith(
      fetch(req).catch(() =>
        new Response(JSON.stringify({ error: 'offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        })
      )
    );
    return;
  }

  // Same-origin app files: cache first, fall back to network
  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).catch(() => {
          // Offline navigation to an uncached URL: serve the app
          if (req.mode === 'navigate') return caches.match('./index.html');
        });
      })
    );
  }
}); 
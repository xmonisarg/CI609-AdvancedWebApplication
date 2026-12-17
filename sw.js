// It will cache the app and the weather API response if offline mode. It will update once it goes online and cache the new response
const CACHE = 'mind-app-v1'; 
const APP_SHELL = [
  './',
  './index.html',
  './css/index.css',
  './js/app.js',
  './js/encryption.js',
  './manifest.json'
];

// Cache the app for offline mode

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Activates the service worker and removes any old cache's the app may have used. 
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch handler: Cache for the app files, and then use the network for the API. If the app is offline it will return an error message
// that the weather could be not fetched.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Weather: It will use the network first from the PHP however will fallback to use for the offline mode of the app.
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

  // App files: cache first, fall back to network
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
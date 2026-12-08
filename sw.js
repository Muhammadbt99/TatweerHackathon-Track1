// Service worker: lets Refill Camp open with no signal at the campsite.
//
// Rule (see docs/spec.md): NETWORK FIRST for the app's own files.
//   - Online: always fetch the newest file, and update the saved copy.
//   - Offline (or the network is too slow): use the saved copy.
// This stops old versions getting stuck on testers' phones.
//
// IMPORTANT: change CACHE_VERSION on every release (and APP_VERSION in
// src/constants.js), so old saved copies are thrown away.
const CACHE_VERSION = 'refillcamp-1.1.0';

// Every file the app needs, as paths relative to this file, so it works
// from any folder (for example a GitHub Pages sub-path).
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './src/constants.js',
  './src/plan.js',
  './src/trip.js',
  './src/store.js',
  './src/strings.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

// With weak signal a request can hang for a long time. After this many
// milliseconds we show the saved copy (the download still finishes in the
// background and updates the saved copy for next time).
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      // cache: 'no-cache' makes the browser check with the server, so we
      // never save an old copy from its normal HTTP cache.
      .then((cache) => cache.addAll(APP_FILES.map((path) => new Request(path, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// "index.html?demo=1" and "index.html" are the same file: save it once.
function withoutSearch(address) {
  const url = new URL(address);
  url.search = '';
  url.hash = '';
  return url.href;
}

// Download the newest copy and save it.
async function fetchAndSave(request) {
  // We fetch by address (not the original request), because a page
  // request can't be given extra options like cache: 'no-cache'.
  let response = await fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' });
  if (response.redirected) {
    // Some browsers refuse a redirected answer for a page, so copy it.
    response = new Response(await response.blob(), { status: response.status, statusText: response.statusText, headers: response.headers });
  }
  if (response.ok) {
    const cache = await caches.open(CACHE_VERSION);
    await cache.put(withoutSearch(request.url), response.clone());
  }
  return response;
}

// Find a saved copy. A page with no saved copy gets the saved index.html.
async function fromCache(request) {
  const cache = await caches.open(CACHE_VERSION);
  const match = await cache.match(request, { ignoreSearch: true });
  if (match) return match;
  if (request.mode === 'navigate') return cache.match('./index.html');
  return undefined;
}

async function networkFirst(request, fromNetwork) {
  const timeout = new Promise((resolve) => {
    setTimeout(() => resolve('timeout'), NETWORK_TIMEOUT_MS);
  });
  try {
    const winner = await Promise.race([fromNetwork, timeout]);
    if (winner !== 'timeout') return winner;
    // Too slow: use the saved copy if we have one, otherwise keep waiting.
    return (await fromCache(request)) ?? (await fromNetwork);
  } catch {
    // No network at all: use the saved copy.
    const saved = await fromCache(request);
    if (saved) return saved;
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  // Only our own files. Links to WhatsApp or to the sources are left alone.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const fromNetwork = fetchAndSave(request);
  // Keep the service worker awake until the new copy is saved.
  event.waitUntil(fromNetwork.catch(() => undefined));
  event.respondWith(networkFirst(request, fromNetwork));
});

// Service worker: lets Refill Camp open with no signal at the campsite.
//
// Rule (see docs/spec.md): NETWORK FIRST for the app's own files.
//   - Online: always fetch the newest file, and update the saved copy.
//   - Offline (or the network is too slow): use the saved copy.
// This stops old versions getting stuck on testers' phones.
//
// IMPORTANT: change CACHE_VERSION on every release (and APP_VERSION in
// src/constants.js), so old saved copies are thrown away.
const CACHE_VERSION = 'refillcamp-1.2.0';

// Every file the app needs, as paths relative to this file, so it works
// from any folder (for example a GitHub Pages sub-path).
// The list is made by a tool: after adding or removing a file (or a
// feature), run "npm run precache". The tests fail if you forget.
// --- APP_FILES: made by "npm run precache" (tools/precache.mjs). Do not edit by hand. ---
const APP_FILES = [
  './',
  './app.js',
  './fonts/fonts.css',
  './fonts/readex-pro-arabic.woff2',
  './fonts/readex-pro-latin.woff2',
  './fonts/reem-kufi-arabic.woff2',
  './fonts/reem-kufi-latin.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './index.html',
  './manifest.webmanifest',
  './src/constants.js',
  './src/features/challenge/badges.js',
  './src/features/challenge/challenge.css',
  './src/features/challenge/day-log.js',
  './src/features/challenge/index.js',
  './src/features/challenge/medals.js',
  './src/features/challenge/strings.ar.js',
  './src/features/challenge/strings.en.js',
  './src/features/registry.js',
  './src/features/share-card/draw.js',
  './src/features/share-card/index.js',
  './src/features/share-card/lines.js',
  './src/features/share-card/share-card.css',
  './src/features/share-card/share.js',
  './src/features/share-card/strings.ar.js',
  './src/features/share-card/strings.en.js',
  './src/features/weather/forecast.js',
  './src/features/weather/index.js',
  './src/features/weather/strings.ar.js',
  './src/features/weather/strings.en.js',
  './src/features/weather/weather.css',
  './src/lang/ar.js',
  './src/lang/en.js',
  './src/plan.js',
  './src/screens/after.css',
  './src/screens/after.js',
  './src/screens/before.css',
  './src/screens/before.js',
  './src/screens/index.js',
  './src/screens/plan-jugs.js',
  './src/screens/plan.css',
  './src/screens/plan.js',
  './src/screens/results-pile.js',
  './src/screens/results.css',
  './src/screens/results.js',
  './src/screens/sources.css',
  './src/screens/sources.js',
  './src/screens/trip-art.js',
  './src/screens/trip.css',
  './src/screens/trip.js',
  './src/screens/welcome.css',
  './src/screens/welcome.js',
  './src/store.js',
  './src/strings.js',
  './src/trip.js',
  './src/ui/art.css',
  './src/ui/art.js',
  './src/ui/base.css',
  './src/ui/components.css',
  './src/ui/components.js',
  './src/ui/dom.js',
  './src/ui/features.js',
  './src/ui/forms.js',
  './src/ui/icons.js',
  './src/ui/language.js',
  './src/ui/router.js',
  './src/ui/shell.css',
  './src/ui/shell.js',
  './src/ui/storage.js',
];
// --- end of APP_FILES ---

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
  // Only our own files. Anything from another website (WhatsApp, the
  // sources, or a weather service a feature asks) goes straight to the
  // network, untouched: we never save other websites' answers.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const fromNetwork = fetchAndSave(request);
  // Keep the service worker awake until the new copy is saved.
  event.waitUntil(fromNetwork.catch(() => undefined));
  event.respondWith(networkFirst(request, fromNetwork));
});

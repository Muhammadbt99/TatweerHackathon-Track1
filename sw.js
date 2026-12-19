// Service worker: lets Refill Camp open with no signal at the campsite.
//
// Rule (see docs/spec.md): NETWORK FIRST for the app's own files.
//   - Online: always fetch the newest file, and update the saved copy.
//   - Offline (or the network is too slow): use the saved copy.
// This stops old versions getting stuck on testers' phones.
//
// IMPORTANT: change CACHE_VERSION on every release (and APP_VERSION in
// src/constants.js), so old saved copies are thrown away.
const CACHE_VERSION = 'refillcamp-2.23.2';

// Every file the app needs, as paths relative to this file, so it works
// from any folder (for example a GitHub Pages sub-path).
// The list is made by a tool: after adding or removing a file (or a
// feature), run "npm run precache". The tests fail if you forget.
// --- APP_FILES: made by "npm run precache" (tools/precache.mjs). Do not edit by hand. ---
const APP_FILES = [
  './',
  './app.js',
  './demo/captions.js',
  './demo/demo.css',
  './demo/demo.js',
  './demo/index.html',
  './demo/scenes.js',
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
  './src/contact.js',
  './src/features/avalanche/avalanche.css',
  './src/features/avalanche/index.js',
  './src/features/avalanche/motion.js',
  './src/features/avalanche/numbers.js',
  './src/features/avalanche/real-results.js',
  './src/features/avalanche/stage.js',
  './src/features/avalanche/strings.ar.js',
  './src/features/avalanche/strings.en.js',
  './src/features/avalanche/words.js',
  './src/features/board/board.css',
  './src/features/board/csv.js',
  './src/features/board/data.js',
  './src/features/board/examples.js',
  './src/features/board/index.js',
  './src/features/board/maths.js',
  './src/features/board/rows.js',
  './src/features/board/strings.ar.js',
  './src/features/board/strings.en.js',
  './src/features/board/view.js',
  './src/features/crew/crew.css',
  './src/features/crew/crew.js',
  './src/features/crew/index.js',
  './src/features/crew/strings.ar.js',
  './src/features/crew/strings.en.js',
  './src/features/emergency/emergency.css',
  './src/features/emergency/index.js',
  './src/features/emergency/numbers.js',
  './src/features/emergency/strings.ar.js',
  './src/features/emergency/strings.en.js',
  './src/features/guests/guests.css',
  './src/features/guests/guests.js',
  './src/features/guests/index.js',
  './src/features/guests/strings.ar.js',
  './src/features/guests/strings.en.js',
  './src/features/history/history.css',
  './src/features/history/history.js',
  './src/features/history/index.js',
  './src/features/history/strings.ar.js',
  './src/features/history/strings.en.js',
  './src/features/kits/index.js',
  './src/features/kits/kits.css',
  './src/features/kits/kits.js',
  './src/features/kits/stickers.js',
  './src/features/kits/strings.ar.js',
  './src/features/kits/strings.en.js',
  './src/features/leave/badges.js',
  './src/features/leave/camp-photos.js',
  './src/features/leave/index.js',
  './src/features/leave/leave.css',
  './src/features/leave/leave.js',
  './src/features/leave/own-answer.js',
  './src/features/leave/photo.js',
  './src/features/leave/record.js',
  './src/features/leave/strings.ar.js',
  './src/features/leave/strings.en.js',
  './src/features/leave/wind.js',
  './src/features/nature/cards.js',
  './src/features/nature/drawings.js',
  './src/features/nature/index.js',
  './src/features/nature/nature.css',
  './src/features/nature/strings.ar.js',
  './src/features/nature/strings.en.js',
  './src/features/order/check.js',
  './src/features/order/index.js',
  './src/features/order/order.css',
  './src/features/order/screen.js',
  './src/features/order/strings.ar.js',
  './src/features/order/strings.en.js',
  './src/features/order/words.js',
  './src/features/pack/bags.js',
  './src/features/pack/index.js',
  './src/features/pack/list.js',
  './src/features/pack/pack.css',
  './src/features/pack/strings.ar.js',
  './src/features/pack/strings.en.js',
  './src/features/plastic/index.js',
  './src/features/plastic/strings.ar.js',
  './src/features/plastic/strings.en.js',
  './src/features/plastic/weight.js',
  './src/features/registry.js',
  './src/features/report/index.js',
  './src/features/report/report.css',
  './src/features/report/report.js',
  './src/features/report/strings.ar.js',
  './src/features/report/strings.en.js',
  './src/features/share-card/draw.js',
  './src/features/share-card/index.js',
  './src/features/share-card/lines.js',
  './src/features/share-card/share-card.css',
  './src/features/share-card/share.js',
  './src/features/share-card/strings.ar.js',
  './src/features/share-card/strings.en.js',
  './src/features/starter/index.js',
  './src/features/starter/numbers.js',
  './src/features/starter/sheet.js',
  './src/features/starter/starter.css',
  './src/features/starter/strings.ar.js',
  './src/features/starter/strings.en.js',
  './src/features/station/counter.js',
  './src/features/station/index.js',
  './src/features/station/station.css',
  './src/features/station/strings.ar.js',
  './src/features/station/strings.en.js',
  './src/features/weather/forecast.js',
  './src/features/weather/history.js',
  './src/features/weather/index.js',
  './src/features/weather/strings.ar.js',
  './src/features/weather/strings.en.js',
  './src/features/weather/weather.css',
  './src/features/why/index.js',
  './src/features/why/strings.ar.js',
  './src/features/why/strings.en.js',
  './src/features/why/why.css',
  './src/features/why/why.js',
  './src/lang/ar.js',
  './src/lang/en.js',
  './src/litter-name.js',
  './src/litter.js',
  './src/plan.js',
  './src/scene/animals.js',
  './src/scene/camp.js',
  './src/scene/land.js',
  './src/scene/people.js',
  './src/scene/scene.css',
  './src/scene/scene.js',
  './src/scene/tap-art.js',
  './src/screens/before-sheet.js',
  './src/screens/camp.js',
  './src/screens/count.js',
  './src/screens/finish-sheet.js',
  './src/screens/index.js',
  './src/screens/plan.js',
  './src/screens/result.js',
  './src/screens/screens.css',
  './src/screens/sources.js',
  './src/screens/start.js',
  './src/store.js',
  './src/strings.js',
  './src/trip.js',
  './src/ui/address.js',
  './src/ui/art.js',
  './src/ui/base.css',
  './src/ui/components.js',
  './src/ui/connection.js',
  './src/ui/dom.js',
  './src/ui/features.js',
  './src/ui/forms.js',
  './src/ui/icons.js',
  './src/ui/language.js',
  './src/ui/litter-art.js',
  './src/ui/parts.css',
  './src/ui/qr.js',
  './src/ui/router.js',
  './src/ui/routes.js',
  './src/ui/rubbish-bar.js',
  './src/ui/send.js',
  './src/ui/sheet.js',
  './src/ui/shell.js',
  './src/ui/sound.js',
  './src/ui/storage.js',
  './src/ui/tally.js',
  './src/ui/updates.js',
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
  if (response.redirected && request.mode === 'navigate') {
    // For example ".../demo" moved to ".../demo/". Send the browser to the
    // new address too: a page shown at the old one looks for its files in
    // the wrong folder and appears with no styles.
    if (response.ok) {
      const cache = await caches.open(CACHE_VERSION);
      await cache.put(withoutSearch(response.url), response.clone());
    }
    return Response.redirect(response.url, 302);
  }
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

// Find a saved copy. A folder address like ".../demo/" gets that folder's
// saved index.html; any other page with no saved copy gets the app's.
async function fromCache(request) {
  const cache = await caches.open(CACHE_VERSION);
  const match = await cache.match(request, { ignoreSearch: true });
  if (match) return match;
  if (request.mode !== 'navigate') return undefined;
  const url = new URL(request.url);
  // Offline, ".../demo" (no slash at the end): go to ".../demo/" if we have it.
  if (!url.pathname.endsWith('/') && !url.pathname.split('/').pop().includes('.')) {
    const folder = new URL(`${url.pathname}/`, url);
    if (await cache.match(new URL('index.html', folder).href)) return Response.redirect(folder.href + url.search, 302);
  }
  if (url.pathname.endsWith('/')) {
    const folderPage = await cache.match(new URL('index.html', url).href);
    if (folderPage) return folderPage;
  }
  return cache.match('./index.html');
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
  // sources) goes straight to the
  // network, untouched: we never save other websites' answers.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // The pitch video page: straight to the network. The video is too big to
  // save on a family's phone, and players ask for it in pieces.
  if (new URL(request.url).pathname.includes('/pitch/')) return;
  const fromNetwork = fetchAndSave(request);
  // Keep the service worker awake until the new copy is saved.
  event.waitUntil(fromNetwork.catch(() => undefined));
  event.respondWith(networkFirst(request, fromNetwork));
});

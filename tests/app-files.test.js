// Checks on the app's files as a whole: offline list, links, safety rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { APP_VERSION } from '../src/constants.js';
import { appFiles, registeredFeatureIds, withAppFiles, ROOT } from '../tools/precache.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

// Every file under a folder, as "src/ui/dom.js" style paths.
function walk(folder) {
  return readdirSync(new URL(folder, root)).flatMap((name) => {
    const path = `${folder}${name}`;
    return statSync(new URL(path, root)).isDirectory() ? walk(`${path}/`) : [path];
  });
}

// The app's code, and the self-running demo page's (demo/): the same rules for both.
const APP_JS = ['app.js', ...walk('src/'), ...walk('demo/')].filter((path) => path.endsWith('.js'));
const APP_CSS = [...walk('src/'), ...walk('demo/')].filter((path) => path.endsWith('.css')).concat(['fonts/fonts.css']);
// The pages a browser opens: the app, and the demo that plays it.
const PAGES = ['index.html', 'demo/index.html'];

// The list in sw.js.
function serviceWorkerFiles() {
  const list = /const APP_FILES = \[([\s\S]*?)\];/.exec(read('sw.js'));
  assert.ok(list, 'APP_FILES list not found in sw.js');
  return [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

// --- the offline list -------------------------------------------------------------

test('the list holds only files, never a folder (the website copies each one)', () => {
  for (const path of serviceWorkerFiles()) {
    if (path === './') continue;
    assert.ok(!path.endsWith('/'), `a folder in the list: ${path}`);
  }
  assert.ok(serviceWorkerFiles().includes('./demo/index.html'), 'the demo page must be published too');
});

test('every file the service worker saves exists', () => {
  for (const path of serviceWorkerFiles()) {
    if (path === './') continue;
    assert.ok(existsSync(new URL(path, root)), `sw.js lists a missing file: ${path}`);
  }
});

test('the offline list in sw.js is up to date (if not: npm run precache)', async () => {
  const expected = appFiles(ROOT, await registeredFeatureIds());
  assert.deepEqual(serviceWorkerFiles(), expected, 'sw.js is out of date. Run: npm run precache');
  // And the tool leaves an up-to-date sw.js exactly as it is.
  const sw = read('sw.js').replace(/\r\n/g, '\n');
  assert.equal(withAppFiles(sw, expected), sw);
});

// Follows every import, stylesheet, font and feature file from each page,
// the way the browser does, and checks each one is saved for offline use
// (that list is also what the website publishes).
test('every file the app loads is saved for offline use', () => {
  const saved = new Set(serviceWorkerFiles());
  const seen = new Set();
  const queue = [];
  const add = (from, link) => {
    if (/^(https?:|data:|#)/.test(link)) return;
    const path = new URL(link, new URL(from, root)).href.slice(root.href.length).split('?')[0];
    if (!seen.has(path)) {
      seen.add(path);
      queue.push(path);
    }
  };
  for (const page of PAGES) {
    for (const m of read(page).matchAll(/(?:href|src)="([^"]+)"/g)) add(page, m[1]);
  }
  while (queue.length > 0) {
    const path = queue.shift();
    assert.ok(existsSync(new URL(path, root)), `the app loads a missing file: ${path}`);
    assert.ok(saved.has(`./${path}`), `not saved for offline use: ${path} (run npm run precache)`);
    if (path.endsWith('.js')) {
      const code = withoutComments(read(path));
      for (const m of code.matchAll(/(?:import|export)\s[^'"]*?from\s*'([^']+)'|import\s*\(\s*'([^']+)'\s*\)|new URL\(\s*'([^']+)',\s*import\.meta\.url\)/g)) {
        add(path, m[1] ?? m[2] ?? m[3]);
      }
    }
    if (path.endsWith('.css')) {
      for (const m of read(path).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) add(path, m[1]);
    }
    if (path.endsWith('.webmanifest')) {
      for (const icon of JSON.parse(read(path)).icons) add(path, icon.src);
    }
  }
  assert.ok(seen.size > 30, 'expected to follow many files');
});

test('CACHE_VERSION in sw.js matches APP_VERSION (bump both on every release)', () => {
  const m = /const CACHE_VERSION = '([^']+)';/.exec(read('sw.js'));
  assert.ok(m, 'CACHE_VERSION not found');
  assert.equal(m[1], `refillcamp-${APP_VERSION}`);
});

// Runs sw.js with a pretend browser, to see what it does with each request.
function loadServiceWorker() {
  const handlers = {};
  const self = {
    location: { origin: 'https://team.github.io' },
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
  };
  const fakeCaches = {
    open: async () => ({ put: async () => {}, match: async () => undefined, addAll: async () => {} }),
    keys: async () => [],
    delete: async () => true,
  };
  const fakeFetch = async () => new Response('ok');
  new Function('self', 'caches', 'fetch', read('sw.js'))(self, fakeCaches, fakeFetch);
  return handlers;
}

function fetchEvent(url, method = 'GET') {
  const event = {
    request: { url, method, mode: 'cors' },
    answered: false,
    respondWith() { event.answered = true; },
    waitUntil() {},
  };
  return event;
}

test('the service worker leaves other websites alone (for example the weather service)', () => {
  const { fetch } = loadServiceWorker();
  const weather = fetchEvent('https://api.open-meteo.com/v1/forecast?latitude=23.13&longitude=53.8');
  fetch(weather);
  assert.equal(weather.answered, false, 'a request to another website must go straight to the network');
  const whatsapp = fetchEvent('https://wa.me/?text=hi');
  fetch(whatsapp);
  assert.equal(whatsapp.answered, false);
});

test('the service worker answers the app\'s own files (network first, saved copy offline)', () => {
  const { fetch } = loadServiceWorker();
  const own = fetchEvent('https://team.github.io/refill/src/ui/dom.js');
  fetch(own);
  assert.equal(own.answered, true);
  const post = fetchEvent('https://team.github.io/refill/', 'POST');
  fetch(post);
  assert.equal(post.answered, false, 'only GET requests are handled');
});

// --- links and safety -------------------------------------------------------------------

test('pages use relative links only (works from a GitHub Pages sub-path)', () => {
  for (const page of PAGES) {
    for (const m of read(page).matchAll(/(?:href|src)="([^"]+)"/g)) {
      assert.doesNotMatch(m[1], /^(\/|https?:)/, `absolute link in ${page}: ${m[1]}`);
    }
  }
  for (const file of APP_CSS) {
    for (const m of read(file).matchAll(/url\(\s*['"]?([^'")]+)/g)) {
      assert.doesNotMatch(m[1], /^(\/|https?:)/, `absolute link in ${file}: ${m[1]}`);
    }
  }
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) {
    assert.ok(existsSync(new URL(icon.src, root)), `manifest icon missing: ${icon.src}`);
  }
});

test('no file loads anything from another website (no CDN, no font website, no trackers)', () => {
  for (const page of PAGES) {
    const html = withoutComments(read(page));
    assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|cdn\.|unpkg|jsdelivr|googletagmanager|analytics/i, page);
  }
  for (const file of APP_CSS) assert.doesNotMatch(read(file), /@import\s+url\(\s*['"]?https?:/i, file);
  for (const file of APP_JS) {
    const code = withoutComments(read(file));
    assert.doesNotMatch(code, /from\s*'https?:|import\(\s*'https?:/, `${file} imports code from a website`);
  }
});

// A feature that really must call a website (like the weather forecast) is
// added here on purpose, so the team sees it in the code review.
// Each entry: the feature's folder, and the ONE website its code may ask.
const NETWORK_ALLOWED = [
  // Open-Meteo: the forecast, the long-range model and past years' weather.
  { folder: 'src/features/weather/', hosts: ['api.open-meteo.com', 'seasonal-api.open-meteo.com', 'archive-api.open-meteo.com'] },
];

test('the app code never uses innerHTML, never asks where you are, and goes online only where allowed', () => {
  for (const file of APP_JS) {
    // Comments may mention these words (to explain the rule), so skip them.
    const code = withoutComments(read(file));
    assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, `${file} writes HTML`);
    // Nobody may ask for the phone's location, allowed folder or not.
    assert.doesNotMatch(code, /geolocation/, `${file} asks for the location`);
    const allowed = NETWORK_ALLOWED.find((entry) => file.startsWith(entry.folder));
    if (!allowed) {
      assert.doesNotMatch(code, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/, `${file} makes a network call`);
      continue;
    }
    // An allowed folder may use fetch, but nothing else that goes online,
    // and a file that uses fetch may name only its one website.
    assert.doesNotMatch(code, /XMLHttpRequest|sendBeacon|WebSocket|EventSource/, `${file} makes a network call`);
    if (/\bfetch\b/.test(code)) {
      for (const m of code.matchAll(/https?:\/\/([^/'"`\s]+)/g)) {
        assert.ok(allowed.hosts.includes(m[1]), `${file} may only ask ${allowed.hosts.join(', ')}, not ${m[1]}`);
      }
    }
  }
});

test('each allowed folder really asks its one website (else take it off the list)', () => {
  for (const { folder, hosts } of NETWORK_ALLOWED) {
    const files = APP_JS.filter((file) => file.startsWith(folder) && /\bfetch\b/.test(withoutComments(read(file))));
    assert.ok(files.length > 0, `${folder} is allowed to go online but never does: remove it from NETWORK_ALLOWED`);
    for (const host of hosts) assert.ok(files.some((file) => read(file).includes(`https://${host}/`)), `${folder} should ask https://${host}/`);
  }
});

test('CSS uses inline-start/end instead of left/right, so Arabic flips by itself', () => {
  const physical = /(?:^|[\s;{])(?:margin|padding|border)-(?:left|right)\b|(?:^|[\s;{])(?:left|right)\s*:|text-align\s*:\s*(?:left|right)|float\s*:\s*(?:left|right)/;
  for (const file of APP_CSS) {
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
    css.split('\n').forEach((line, i) => {
      assert.doesNotMatch(line, physical, `${file} line ${i + 1} uses left/right: ${line.trim()}`);
    });
  }
});

test('the fonts are ours: in fonts/, with their licences, and small', () => {
  const fonts = readdirSync(new URL('fonts/', root));
  const woff2 = fonts.filter((name) => name.endsWith('.woff2'));
  assert.ok(woff2.length >= 2, 'expected the font files in fonts/');
  assert.ok(fonts.some((name) => /^OFL-/.test(name)), 'the OFL licence must be next to the fonts');
  const total = woff2.reduce((sum, name) => sum + statSync(new URL(`fonts/${name}`, root)).size, 0);
  assert.ok(total < 150 * 1024, `fonts are ${Math.round(total / 1024)} KB; keep them under 150 KB`);
});

// ".../demo" without the slash once showed the demo with no styles, because
// the service worker hid GitHub's move to ".../demo/".
test('a folder address without the slash goes to the address with the slash', () => {
  const sw = read('sw.js');
  assert.match(sw, /response\.redirected && request\.mode === 'navigate'/);
  assert.match(sw, /Response\.redirect\(response\.url, 302\)/);
  assert.match(read('demo/index.html'), /if \(!location\.pathname\.endsWith\('\/'\)\) location\.replace/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// The service worker saves these files for offline use. If one is missing,
// the whole offline copy fails to install, so check them all exist.
function serviceWorkerFiles() {
  const sw = read('sw.js');
  const list = /const APP_FILES = \[([\s\S]*?)\];/.exec(sw);
  assert.ok(list, 'APP_FILES list not found in sw.js');
  return [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

test('every file the service worker saves exists', () => {
  for (const path of serviceWorkerFiles()) {
    if (path === './') continue;
    assert.ok(existsSync(new URL(path, root)), `sw.js lists a missing file: ${path}`);
  }
});

test('the service worker saves every JavaScript module, so the app works offline', () => {
  const files = serviceWorkerFiles();
  assert.ok(files.includes('./app.js'));
  for (const name of readdirSync(new URL('src/', root))) {
    if (name.endsWith('.js')) assert.ok(files.includes(`./src/${name}`), `sw.js is missing ./src/${name}`);
  }
});

test('the service worker has a CACHE_VERSION to bump on every release', () => {
  assert.match(read('sw.js'), /const CACHE_VERSION = '[^']+';/);
});

test('pages use relative links only (works from a GitHub Pages sub-path)', () => {
  const html = read('index.html');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    assert.doesNotMatch(m[1], /^(\/|https?:)/, `absolute link in index.html: ${m[1]}`);
  }
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) {
    assert.ok(existsSync(new URL(icon.src, root)), `manifest icon missing: ${icon.src}`);
  }
});

test('the app code never uses innerHTML and makes no network calls of its own', () => {
  for (const file of ['app.js', 'src/plan.js', 'src/trip.js', 'src/store.js', 'src/strings.js', 'src/constants.js']) {
    // Comments may mention these words (to explain the rule), so skip them.
    const code = read(file).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, `${file} writes HTML`);
    assert.doesNotMatch(code, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/, `${file} makes a network call`);
  }
});

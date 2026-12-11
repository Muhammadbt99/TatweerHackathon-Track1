// Checks on night counting (src/features/night/): the feature's shape and
// words, the class on <html> (saved, and only on the Camp tab), keeping the
// screen on with a pretend navigator, and the contrast of its colours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import night from '../src/features/night/index.js';
import { createNightMode, SAVED_KEY, ROOT_CLASS } from '../src/features/night/night.js';
import { featureProblems } from '../src/ui/features.js';
import { createKeyStore } from '../src/ui/storage.js';

// A pretend phone storage, to check what really gets written.
function fakeStorage() {
  const memory = new Map();
  return {
    memory,
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, String(v)),
    removeItem: (k) => memory.delete(k),
    key: (i) => [...memory.keys()][i] ?? null,
    get length() { return memory.size; },
  };
}

// A pretend <html>: only its class list.
function fakeRoot() {
  const classes = new Set();
  return {
    has: (name) => classes.has(name),
    classList: { toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) },
  };
}

// A pretend navigator.wakeLock that records what happens.
function fakeNavigator() {
  const log = { asked: 0, held: 0, released: 0, sentinels: [] };
  const wakeLock = {
    async request(type) {
      assert.equal(type, 'screen');
      log.asked += 1;
      const listeners = [];
      const sentinel = {
        released: false,
        addEventListener: (name, fn) => { if (name === 'release') listeners.push(fn); },
        async release() {
          if (sentinel.released) return;
          sentinel.released = true;
          log.released += 1;
          for (const fn of listeners) fn();
        },
      };
      log.sentinels.push(sentinel);
      log.held += 1;
      return sentinel;
    },
  };
  return { log, nav: { wakeLock } };
}

function setup({ storage = fakeStorage(), demo = false, nav = null, doc = { visibilityState: 'visible' } } = {}) {
  const keys = createKeyStore({ demo, storage });
  const root = fakeRoot();
  let changes = 0;
  const mode = createNightMode({ keys, root, nav, doc, onChange: () => { changes += 1; } });
  return { storage, keys, root, doc, mode, changes: () => changes };
}

// --- the feature ----------------------------------------------------------------------

test('the night feature has the right shape', () => {
  assert.deepEqual(featureProblems(night), []);
  assert.equal(night.id, 'night');
  assert.equal(night.campWidgets.length, 1);
  assert.match(night.styles[0], /night\.css$/);
});

test('night counting has the same words in English and Arabic, with no English in the Arabic', () => {
  const { en, ar } = night.strings;
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const [key, text] of Object.entries(ar)) {
    assert.ok(text.trim(), `empty Arabic: ${key}`);
    assert.equal(text.match(/[A-Za-z]/), null, `${key} has English letters`);
    assert.doesNotMatch(text, /"|زجاج/, `${key} breaks docs/arabic-glossary.md`);
  }
});

// --- the class, saved ---------------------------------------------------------------------

test('turning it on adds the class on the Camp tab and saves the choice', async () => {
  const { storage, root, mode } = setup();
  assert.equal(mode.on, false);
  await mode.setCamp(true);
  assert.equal(root.has(ROOT_CLASS), false);
  await mode.set(true);
  assert.equal(root.has(ROOT_CLASS), true);
  assert.equal(storage.memory.get(`refillcamp.${SAVED_KEY}`), 'true');
  await mode.set(false);
  assert.equal(root.has(ROOT_CLASS), false);
  assert.equal(storage.memory.get(`refillcamp.${SAVED_KEY}`), 'false');
});

test('the saved choice comes back on the next visit', async () => {
  const storage = fakeStorage();
  await setup({ storage }).mode.set(true);
  const next = setup({ storage });
  assert.equal(next.mode.on, true);
  await next.mode.setCamp(true);
  assert.equal(next.root.has(ROOT_CLASS), true);
});

test('example mode never writes to the phone, but still works for the visit', async () => {
  const { storage, root, mode } = setup({ demo: true });
  await mode.setCamp(true);
  await mode.set(true);
  assert.equal(root.has(ROOT_CLASS), true);
  assert.equal(storage.memory.size, 0);
});

test('the class is only there on the Camp tab', async () => {
  const { root, mode } = setup();
  await mode.set(true);
  assert.equal(root.has(ROOT_CLASS), false, 'not before the Camp tab shows');
  await mode.setCamp(true);
  assert.equal(root.has(ROOT_CLASS), true);
  await mode.setCamp(false); // went to another tab
  assert.equal(root.has(ROOT_CLASS), false);
  assert.equal(mode.on, true, 'the choice is kept');
  await mode.setCamp(true); // came back
  assert.equal(root.has(ROOT_CLASS), true);
});

// --- keeping the screen on ------------------------------------------------------------------

test('the screen is kept on while on and on the Camp tab, and let go when turned off', async () => {
  const { log, nav } = fakeNavigator();
  const { mode } = setup({ nav });
  await mode.setCamp(true);
  assert.equal(log.asked, 0, 'not asked while off');
  await mode.set(true);
  assert.equal(log.asked, 1);
  assert.equal(mode.awake, true);
  await mode.set(false);
  assert.equal(log.released, 1);
  assert.equal(mode.awake, false);
});

test('leaving the Camp tab lets the screen go, coming back asks again', async () => {
  const { log, nav } = fakeNavigator();
  const { mode } = setup({ nav });
  await mode.set(true);
  await mode.setCamp(true);
  assert.equal(mode.awake, true);
  await mode.setCamp(false);
  assert.equal(log.released, 1);
  assert.equal(mode.awake, false);
  await mode.setCamp(true);
  assert.equal(log.asked, 2);
  assert.equal(mode.awake, true);
});

test('after the page was hidden, it asks again when it shows', async () => {
  const { log, nav } = fakeNavigator();
  const { mode, doc } = setup({ nav });
  await mode.set(true);
  await mode.setCamp(true);
  // The phone lets go by itself when the page is hidden.
  doc.visibilityState = 'hidden';
  await log.sentinels[0].release();
  assert.equal(mode.awake, false);
  await mode.sync();
  assert.equal(log.asked, 1, 'not asked while hidden');
  doc.visibilityState = 'visible';
  await mode.sync();
  assert.equal(log.asked, 2);
  assert.equal(mode.awake, true);
});

test('turned off while still asking: the lock is let go as soon as it comes', async () => {
  const { log, nav } = fakeNavigator();
  const { mode } = setup({ nav });
  await mode.setCamp(true);
  const asking = mode.set(true);
  await mode.set(false);
  await asking;
  assert.equal(log.asked, 1);
  assert.equal(log.released, 1);
  assert.equal(mode.awake, false);
});

test('two quick syncs ask only once', async () => {
  const { log, nav } = fakeNavigator();
  const { mode } = setup({ nav });
  await mode.setCamp(true);
  await Promise.all([mode.set(true), mode.sync(), mode.sync()]);
  assert.equal(log.asked, 1);
});

test('no wake lock, no navigator, or a refused request: no crash and no "screen stays on"', async () => {
  for (const nav of [null, {}, { wakeLock: {} }, { wakeLock: { request: () => Promise.reject(new Error('NotAllowedError')) } }]) {
    const { root, mode } = setup({ nav, doc: null });
    await mode.setCamp(true);
    await mode.set(true);
    assert.equal(root.has(ROOT_CLASS), true, 'the dark look still works');
    assert.equal(mode.awake, false);
    await mode.set(false);
  }
});

test('the screen redraws when "screen stays on" changes', async () => {
  const { nav } = fakeNavigator();
  const { mode, changes } = setup({ nav });
  await mode.setCamp(true);
  const before = changes();
  await mode.set(true);
  assert.ok(changes() > before);
});

// --- contrast (WCAG) ------------------------------------------------------------------------

// The --night-* colours, read from the CSS file itself.
const css = readFileSync(new URL('../src/features/night/night.css', import.meta.url), 'utf8');
const colour = (name) => {
  const found = new RegExp(`--night-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(css);
  assert.ok(found, `--night-${name} not found in night.css`);
  return found[1];
};

// Relative luminance and contrast ratio, as in WCAG 2.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test('the contrast check itself is right', () => {
  assert.equal(contrast('#ffffff', '#000000').toFixed(1), '21.0');
  assert.equal(contrast('#777777', '#ffffff').toFixed(2), '4.48');
});

test('every night text colour passes WCAG AA (4.5:1) on its background', () => {
  const pairs = [
    ['text', 'bg'], ['text', 'panel'], ['text', 'soft'],
    ['dim', 'bg'], ['dim', 'panel'],
    ['on-action', 'action'],
    ['tap-text', 'tap-jug'], ['tap-text', 'tap-jug-end'],
    ['tap-text', 'tap-bottle'], ['tap-text', 'tap-bottle-end'],
  ];
  for (const [text, back] of pairs) {
    const ratio = contrast(colour(text), colour(back));
    assert.ok(ratio >= 4.5, `--night-${text} on --night-${back}: ${ratio.toFixed(2)}:1`);
  }
});

test('night focus rings stand out (3:1) everywhere they can be', () => {
  for (const back of ['bg', 'panel', 'soft', 'tap-jug', 'tap-bottle']) {
    const ratio = contrast(colour('focus'), colour(back));
    assert.ok(ratio >= 3, `--night-focus on --night-${back}: ${ratio.toFixed(2)}:1`);
  }
});

test('night mode stays dim: no background is brighter than a dark brown', () => {
  for (const back of ['bg', 'panel', 'soft', 'tap-jug', 'tap-jug-end', 'tap-bottle', 'tap-bottle-end']) {
    assert.ok(luminance(colour(back)) < 0.02, `--night-${back} is too bright for the dark`);
  }
});

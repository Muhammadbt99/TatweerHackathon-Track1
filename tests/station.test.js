// Checks on the refill station counter (src/features/station/): the maths
// comes from the constants, undo never goes below 0, the counter is saved
// and restored, example mode never writes, and the words exist in both languages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSTANTS } from '../src/constants.js';
import { STRINGS, addStrings, setLanguage, t } from '../src/strings.js';
import { featureProblems } from '../src/ui/features.js';
import { pickScreen } from '../src/ui/routes.js';
import { createKeyStore } from '../src/ui/storage.js';
import station from '../src/features/station/index.js';
import en from '../src/features/station/strings.en.js';
import ar from '../src/features/station/strings.ar.js';
import { SAVED_KEY, emptyCounter, normalize, tap, numbers, load, save } from '../src/features/station/counter.js';

const TODAY = '2026-12-26';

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

// Runs `fn` with the feature's words loaded, in one language, then takes them away.
function inLanguage(code, fn) {
  const added = Object.entries(station.strings).map(([lang, table]) => {
    const missing = Object.fromEntries(Object.entries(table).filter(([key]) => !(key in STRINGS[lang])));
    addStrings(lang, missing);
    return [lang, Object.keys(missing)];
  });
  try {
    setLanguage(code);
    return fn();
  } finally {
    setLanguage('en');
    for (const [lang, keys] of added) for (const key of keys) delete STRINGS[lang][key];
  }
}

// --- the maths -----------------------------------------------------------------------

test('litres are jugs x the jug size, and small bottles are litres / the bottle size, rounded down', () => {
  assert.deepEqual(numbers(emptyCounter(TODAY)), { jugs: 0, cups: 0, litres: 0, smallBottles: 0 });
  for (const jugs of [1, 2, 5, 10, 37, 100]) {
    const n = numbers({ jugs, cups: 3, since: TODAY });
    const litres = jugs * CONSTANTS.jugLitres.value;
    assert.ok(Math.abs(n.litres - litres) < 0.05, `${jugs} jugs: ${n.litres} L`);
    assert.equal(n.smallBottles, Math.floor(Math.round(litres * 10) / 10 / CONSTANTS.smallBottleLitres.value + 1e-9));
    assert.equal(n.cups, 3);
  }
});

test('one jug is 18.9 L, the same water as 37 small bottles (rounded down from 37.8)', () => {
  const n = numbers({ jugs: 1, cups: 0, since: TODAY });
  assert.equal(n.litres, CONSTANTS.jugLitres.value);
  assert.equal(n.smallBottles, 37);
});

test('the small-bottle number never goes up by float luck, and never shows a fraction', () => {
  for (let jugs = 0; jugs <= 500; jugs += 1) {
    const n = numbers({ jugs, cups: 0, since: TODAY });
    assert.ok(Number.isInteger(n.smallBottles));
    assert.ok(n.smallBottles * CONSTANTS.smallBottleLitres.value <= n.litres + 1e-9, `${jugs} jugs`);
    assert.ok((n.smallBottles + 1) * CONSTANTS.smallBottleLitres.value > n.litres - 1e-9, `${jugs} jugs`);
  }
});

// --- tapping and undo --------------------------------------------------------------------

test('tap adds one, undo takes one away, and never goes below 0', () => {
  let counter = emptyCounter(TODAY);
  counter = tap(counter, 'jugs', 1);
  counter = tap(counter, 'jugs', 1);
  counter = tap(counter, 'cups', 1);
  assert.deepEqual([counter.jugs, counter.cups], [2, 1]);
  counter = tap(counter, 'jugs', -1);
  assert.equal(counter.jugs, 1);
  for (let i = 0; i < 5; i += 1) {
    counter = tap(counter, 'jugs', -1);
    counter = tap(counter, 'cups', -1);
  }
  assert.deepEqual([counter.jugs, counter.cups], [0, 0]);
});

test('tap does not change the old counter, and ignores unknown kinds', () => {
  const before = emptyCounter(TODAY);
  const after = tap(before, 'jugs', 1);
  assert.equal(before.jugs, 0);
  assert.equal(after.since, TODAY);
  assert.deepEqual(tap(before, 'people', 1), before);
});

// --- saving ---------------------------------------------------------------------------------

test('a counter is saved under "station" with its date, and comes back after a reload', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ storage });
  assert.deepEqual(load(keys, TODAY), emptyCounter(TODAY));
  assert.ok(save(keys, { jugs: 7, cups: 12, since: '2026-12-25' }));
  assert.ok(storage.memory.has(`refillcamp.${SAVED_KEY}`));
  const afterReload = load(createKeyStore({ storage }), TODAY);
  assert.deepEqual(afterReload, { jugs: 7, cups: 12, since: '2026-12-25' });
});

test('broken saved data gives a safe counter', () => {
  assert.deepEqual(normalize(null, TODAY), emptyCounter(TODAY));
  assert.deepEqual(normalize('nope', TODAY), emptyCounter(TODAY));
  assert.deepEqual(normalize({ jugs: -3, cups: 1.5, since: 'yesterday' }, TODAY), emptyCounter(TODAY));
  assert.deepEqual(normalize({ jugs: 4, cups: 2, since: '2026-12-25' }, TODAY), { jugs: 4, cups: 2, since: '2026-12-25' });
  const storage = fakeStorage();
  storage.setItem(`refillcamp.${SAVED_KEY}`, '{not json');
  assert.deepEqual(load(createKeyStore({ storage }), TODAY), emptyCounter(TODAY));
});

test('example mode keeps the counter in memory and never writes to the phone', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ demo: true, storage });
  assert.ok(save(keys, { jugs: 3, cups: 1, since: TODAY }));
  assert.equal(load(keys, TODAY).jugs, 3); // it still works during the visit
  assert.equal(storage.memory.size, 0);
});

test('starting again saves a counter at 0 with the new day', () => {
  const keys = createKeyStore({ storage: fakeStorage() });
  save(keys, { jugs: 9, cups: 9, since: '2026-12-25' });
  save(keys, emptyCounter(TODAY));
  assert.deepEqual(load(keys, '2099-01-01'), emptyCounter(TODAY));
});

// --- the feature ------------------------------------------------------------------------------

test('the feature has no problems, and its screen is open before consent', () => {
  assert.deepEqual(featureProblems(station), []);
  assert.equal(station.screens[0].id, 'station');
  assert.equal(station.screens[0].open, true);
  assert.equal(station.menuItems[0].screen, 'station');
  const openIds = station.screens.filter((s) => s.open).map((s) => s.id);
  assert.equal(pickScreen('station', { consent: false, trip: null, extraIds: ['station'], openIds }), 'station');
});

test('the words hold no size of their own: 18.9 and 500 come from the constants', () => {
  for (const table of [en, ar]) {
    for (const [key, text] of Object.entries(table)) assert.doesNotMatch(text, /18[.,]9|\b500\b/, key);
  }
  assert.match(en['station.bottlesLabel'], /\{ml\}/);
});

// --- the words ----------------------------------------------------------------------------------

test('every English word has an Arabic one with the same {placeholders}, and no more', () => {
  const holes = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(',');
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) assert.equal(holes(ar[key]), holes(en[key]), key);
});

test('the words read well in both languages (no raw keys, no leftover holes, no "bottles avoided")', () => {
  for (const code of ['en', 'ar']) {
    inLanguage(code, () => {
      for (const key of Object.keys(en)) {
        const text = t(key, { ml: 500, date: '26 Dec 2026', jugs: 3, litres: 56.7, cups: 8 });
        assert.notEqual(text, key, `${code} ${key} is missing`);
        assert.doesNotMatch(text, /\{\w+\}|undefined|NaN/, `${code} ${key}`);
      }
    });
  }
  inLanguage('en', () => assert.doesNotMatch(Object.values(en).join(' '), /avoided/i));
});

test('the Arabic follows the glossary: جالون for the jug, عبوة for the bottle, no space before a unit', () => {
  assert.match(ar['station.jugsLabel'], /جالون/);
  assert.match(ar['station.bottlesLabel'], /عبوة/);
  for (const [key, text] of Object.entries(ar)) {
    assert.doesNotMatch(text, /(\d|\})[ \t](لتر|مل)(?=[\s.,،)]|$)/, `${key}: use \\u00A0 before a unit`);
    assert.doesNotMatch(text, /زجاج|عبوات? كبيرة|"/, key);
  }
});

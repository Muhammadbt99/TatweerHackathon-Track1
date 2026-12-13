// Checks on "Bag in, bag out" (src/features/pack/bags.js and the bag parts of
// the packing list and the drive-home sheet): the bag count rule, the
// promise, the bags-back stepper, and example mode never writing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import pack from '../src/features/pack/index.js';
import leave from '../src/features/leave/index.js';
import { SAVED_KEY, bagsToPack, readBags, loadBags, saveBags, allBagsBack } from '../src/features/pack/bags.js';
import { packList, itemWords } from '../src/features/pack/list.js';
import { featureProblems } from '../src/ui/features.js';
import { createKeyStore } from '../src/ui/storage.js';
import { planWater } from '../src/plan.js';
import { createTrip } from '../src/trip.js';
import { STRINGS, addStrings, setLanguage } from '../src/strings.js';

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

function withWords(fn) {
  const added = [pack, leave].flatMap((feature) => Object.entries(feature.strings).map(([lang, table]) => {
    const missing = Object.fromEntries(Object.entries(table).filter(([key]) => !(key in STRINGS[lang])));
    addStrings(lang, missing);
    return [lang, Object.keys(missing)];
  }));
  try {
    return fn();
  } finally {
    setLanguage('en');
    for (const [lang, keys] of added) for (const key of keys) delete STRINGS[lang][key];
  }
}

const tripWithDays = (days) => {
  const plan = { people: 4, days, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };
  return createTrip({ code: 'RC-BAGS', plan, planResult: planWater(plan), now: '2026-12-11T08:00:00.000Z' });
};

test('bag rule: one for each day plus one spare, none when the days are unknown', () => {
  assert.equal(bagsToPack(1), 2);
  assert.equal(bagsToPack(3), 4);
  for (const bad of [0, -1, 1.5, null, undefined, '2', Number.NaN]) assert.equal(bagsToPack(bad), null, String(bad));
});

test('the packing list shows "Rubbish bags: N" from the trip days, and the source row is a team choice', () => withWords(() => {
  const item = packList(tripWithDays(3)).find((x) => x.id === 'bags');
  assert.equal(item.id, 'bags'); // the tick id never changes
  assert.equal(itemWords(item).label, 'Rubbish bags: 4');
  setLanguage('ar');
  assert.equal(itemWords(item).label, 'أكياس القمامة: 4');
  assert.deepEqual(featureProblems(pack), []);
  assert.deepEqual(pack.sources.map((row) => row.basis), ['team choice']);
}));

test('the promise is saved for this trip only, as a yes', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ storage });
  assert.equal(loadBags(keys, 'RC-AAAA').promise, false);
  assert.ok(saveBags(keys, 'RC-AAAA', { promise: true }));
  assert.equal(loadBags(keys, 'RC-AAAA').promise, true);
  assert.equal(loadBags(keys, 'RC-BBBB').promise, false, 'a new trip starts with no promise');
  assert.deepEqual(JSON.parse(storage.getItem(`refillcamp.${SAVED_KEY}`)), { code: 'RC-AAAA', promise: true, back: 0 });
});

test('bags back: the stepper stays between 0 and the bags packed, and keeps the promise', () => {
  const keys = createKeyStore({ storage: fakeStorage() });
  saveBags(keys, 'RC-AAAA', { promise: true });
  for (let i = 0; i < 6; i += 1) saveBags(keys, 'RC-AAAA', { back: loadBags(keys, 'RC-AAAA', 3).back + 1 }, 3);
  assert.equal(loadBags(keys, 'RC-AAAA', 3).back, 3);
  assert.ok(loadBags(keys, 'RC-AAAA').promise);
  for (let i = 0; i < 6; i += 1) saveBags(keys, 'RC-AAAA', { back: loadBags(keys, 'RC-AAAA', 3).back - 1 }, 3);
  assert.equal(loadBags(keys, 'RC-AAAA', 3).back, 0);
  assert.ok(allBagsBack(3, 3) && allBagsBack(4, 3) && !allBagsBack(2, 3) && !allBagsBack(0, null));
});

test('broken saved data reads as no promise and no bags', () => {
  for (const bad of [null, 'x', 5, [], { code: 'RC-OTHER', promise: true, back: 2 }, { code: 'RC-AAAA', promise: 'yes', back: -3 }, { code: 'RC-AAAA', back: 1.5 }]) {
    assert.deepEqual(readBags(bad, 'RC-AAAA'), { promise: false, back: 0 });
  }
  assert.equal(saveBags(createKeyStore({ storage: fakeStorage() }), null, { promise: true }), false);
});

test('example mode never writes bags or the promise to the phone', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ demo: true, storage });
  assert.ok(saveBags(keys, 'RC-DEMO', { promise: true }));
  assert.ok(saveBags(keys, 'RC-DEMO', { back: 2 }, 3));
  assert.deepEqual(loadBags(keys, 'RC-DEMO', 3), { promise: true, back: 2 }); // kept in memory for this visit
  assert.equal(storage.memory.size, 0);
});

test('the new words exist in both languages with the same {placeholders}', () => {
  const holes = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const feature of [pack, leave]) {
    const { en, ar } = feature.strings;
    for (const key of Object.keys(en).filter((k) => /bags|promise|bagsN/.test(k))) {
      assert.ok(ar[key], `${key} has no Arabic`);
      assert.equal(holes(ar[key]), holes(en[key]), key);
    }
  }
  assert.ok(leave.strings.en['leave.bags.thanks'] && pack.strings.en['pack.promise.button']);
});

test('the packing list has a Back button to where you came from', () => {
  const code = readFileSync(new URL('../src/features/pack/index.js', import.meta.url), 'utf8');
  assert.match(code, /id: 'pack-back'/);
  assert.match(code, /ctx\.back\('camp'\)/);
  const router = readFileSync(new URL('../src/ui/router.js', import.meta.url), 'utf8');
  assert.match(router, /function back\(fallback\)/);
});

// Closing "Count your rubbish" by mistake must not lose the taps. The tiles
// are saved as a draft with the trip code, and come back when the sheet opens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startingCounts, FINISH_DRAFT } from '../src/screens/finish-sheet.js';
import { createKeyStore } from '../src/ui/storage.js';

const trip = { code: 'RC-4F7K', end: null };
const taps = { waterBottles: 12, juiceSoda: 6, bags: 4, foodPacks: null, charcoalWood: null, other: null };

test('the taps so far come back for the same trip', () => {
  assert.deepEqual(startingCounts(trip, { code: 'RC-4F7K', counts: taps }), taps);
});

test('another trip\'s taps never show up', () => {
  const fresh = startingCounts(trip, { code: 'RC-OLD1', counts: taps });
  assert.equal(fresh.waterBottles, null);
  assert.equal(fresh.bags, null);
});

test('no draft, or a broken one: empty tiles (never zeros)', () => {
  for (const draft of [null, {}, { code: 'RC-4F7K' }, { code: 'RC-4F7K', counts: 'oops' }]) {
    const counts = startingCounts(trip, draft);
    assert.ok(Object.values(counts).every((n) => n === null), JSON.stringify(draft));
  }
});

test('changing a finished trip starts from its saved counts', () => {
  const finished = { code: 'RC-4F7K', end: { bottlesInRubbish: 9, otherDrinksInRubbish: 2, litter: { bags: 1, foodPacks: 0, charcoalWood: null, other: null } } };
  const counts = startingCounts(finished, null);
  assert.equal(counts.waterBottles, 9);
  assert.equal(counts.juiceSoda, 2);
  assert.equal(counts.bags, 1);
});

test('the draft is a normal Refill Camp key, so "Delete all my data" removes it', () => {
  const memory = new Map();
  const storage = {
    getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v), removeItem: (k) => memory.delete(k),
    key: (i) => [...memory.keys()][i], get length() { return memory.size; },
  };
  const keys = createKeyStore({ storage });
  keys.set(FINISH_DRAFT, { code: 'RC-4F7K', counts: taps });
  assert.deepEqual(keys.get(FINISH_DRAFT).counts, taps);
  keys.clearAll();
  assert.equal(keys.get(FINISH_DRAFT), null);
});

test('the sheet saves on every tap and removes the draft once the trip is finished', () => {
  const code = readFileSync(new URL('../src/screens/finish-sheet.js', import.meta.url), 'utf8');
  assert.match(code, /createTally\(\{ values, onChange \}\)/);
  assert.match(code, /ctx\.keys\.remove\(FINISH_DRAFT\)/);
});

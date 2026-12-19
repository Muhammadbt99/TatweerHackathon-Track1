// Closing "Count your rubbish" by mistake must not lose the taps. The tiles
// are saved as a draft with the trip code, and come back when the sheet opens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startingCounts, campBottles, readKept, FINISH_DRAFT } from '../src/screens/finish-sheet.js';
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
  assert.match(code, /createTally\(\{ values, onChange: /);
  assert.match(code, /ctx\.keys\.remove\(FINISH_DRAFT\)/);
});

// The audit found the count started empty even after tapping bottles at camp.
test('small bottles tapped at camp fill in the count when there is no draft yet', () => {
  const trip = { code: 'T1', counters: { bottlesOpened: 3, jugFills: 5 } };
  assert.equal(startingCounts(trip, null).waterBottles, 3);
  assert.equal(campBottles(trip), 3);
});

test('a draft or an earlier finish wins over the camp taps', () => {
  const trip = { code: 'T1', counters: { bottlesOpened: 3 } };
  assert.equal(startingCounts(trip, { code: 'T1', counts: { waterBottles: 7 } }).waterBottles, 7);
  assert.equal(startingCounts({ ...trip, end: { bottlesInRubbish: 1 } }, null).waterBottles, 1);
});

test('no bottles tapped at camp: the count starts empty, never 0', () => {
  assert.equal(startingCounts({ code: 'T1', counters: { bottlesOpened: 0 } }, null).waterBottles, null);
  assert.equal(campBottles({}), null);
});

test('the last questions are kept with the draft, and anything broken in it is left out', () => {
  const answers = { jugsUsed: 3, refilledDuringTrip: false, useAgain: 'maybe', other: 'Good trip' };
  assert.deepEqual(readKept(answers), answers);
  assert.deepEqual(readKept({ jugsUsed: -1, refilledDuringTrip: 'yes', useAgain: '<b>', other: 5 }), {});
  for (const broken of [null, undefined, 'x', 7, []]) assert.deepEqual(readKept(broken), {});
  assert.equal(readKept({ other: 'a'.repeat(900) }).other.length, 500);
});

test('the "Other" name is checked for phone numbers before Next, like the comment', () => {
  const code = readFileSync(new URL('../src/screens/finish-sheet.js', import.meta.url), 'utf8');
  assert.match(code, /function done\(\) \{[^}]*hasContact\(nameInput\.value\)/);
});

test('a huge last trip never draws more than 60 bottles', async () => {
  const { bottleCounts } = await import('../src/scene/camp.js');
  const { kept, avoided } = bottleCounts({ expected: 2100000, now: 0 });
  assert.ok(kept + avoided <= 60);
  assert.equal(bottleCounts({ expected: 36, now: 8 }).scale, 1);
});

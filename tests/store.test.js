import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY, emptyState, loadState, saveState, createStore, makeDemoState, DEMO_TODAY,
} from '../src/store.js';
import { tripResults, toCsvRow, toShareText, todayCount, CSV_COLUMNS } from '../src/trip.js';

// A pretend localStorage for tests.
function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
  };
}

// localStorage that throws, like a blocked or full browser.
const brokenStorage = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('full'); },
  removeItem() { throw new Error('blocked'); },
};

test('the storage key is refillcamp.v1', () => {
  assert.equal(STORAGE_KEY, 'refillcamp.v1');
});

test('save then load gives the same data back', () => {
  const storage = fakeStorage();
  const state = emptyState();
  state.consent = { parentOk: true, understood: true, at: '2026-12-12T08:00:00.000Z' };
  assert.equal(saveState(storage, state), true);
  assert.deepEqual(loadState(storage), state);
});

test('missing, broken or unknown data loads as a fresh empty state', () => {
  assert.deepEqual(loadState(fakeStorage()), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: '{not json' })), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: '{"version":2}' })), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [STORAGE_KEY]: 'null' })), emptyState());
  assert.deepEqual(loadState(null), emptyState());
  assert.deepEqual(loadState(brokenStorage), emptyState());
});

test('a blocked or full storage makes save return false instead of crashing', () => {
  assert.equal(saveState(brokenStorage, emptyState()), false);
  assert.equal(saveState(null, emptyState()), false);
});

test('a real store saves and deletes', () => {
  const storage = fakeStorage();
  const store = createStore({ storage });
  assert.equal(store.isDemo, false);
  store.state.consent = { parentOk: true, understood: true, at: 'x' };
  assert.equal(store.save(), true);
  assert.ok(storage.data.has(STORAGE_KEY));
  assert.equal(store.clearAll(), true);
  assert.equal(storage.data.has(STORAGE_KEY), false);
  assert.deepEqual(store.state, emptyState());
});

test('a demo store never reads, writes or deletes the real data', () => {
  const realTrip = JSON.stringify({ version: 1, consent: { parentOk: true }, trip: { code: 'RC-REAL' }, pastTrips: [] });
  const storage = fakeStorage({ [STORAGE_KEY]: realTrip });
  let touched = 0;
  const spy = {
    getItem: (k) => { touched += 1; return storage.getItem(k); },
    setItem: (k, v) => { touched += 1; storage.setItem(k, v); },
    removeItem: (k) => { touched += 1; storage.removeItem(k); },
  };
  const store = createStore({ demo: true, storage: spy });
  assert.equal(store.isDemo, true);
  assert.equal(store.state.trip.code, 'RC-DEMO');
  store.state.trip.counters.bottlesOpened += 1;
  assert.equal(store.save(), false);
  assert.equal(store.clearAll(), false);
  assert.equal(touched, 0);
  assert.equal(storage.getItem(STORAGE_KEY), realTrip);
});

test('the demo data is complete and gives sensible results', () => {
  const demo = makeDemoState();
  assert.equal(demo.trip.planResult.jugs, 4);
  const r = tripResults(demo.trip);
  assert.equal(r.countSource, 'rubbish');
  assert.equal(r.claimHeld, true);
  // The code can never clash with a real code (real codes never use O).
  assert.match(demo.trip.code, /O/);
});

test('the demo data has believable extra answers and a "today" for the counters', () => {
  const { trip } = makeDemoState();
  assert.equal(trip.baseline.campRegion, 'liwa');
  assert.ok(Number.isInteger(trip.baseline.otherDrinks) && trip.baseline.otherDrinks > 0);
  assert.ok(Number.isInteger(trip.end.otherDrinksInRubbish) && trip.end.otherDrinksInRubbish > 0);
  // The taps of each day add up to the totals.
  for (const key of ['bottlesOpened', 'jugFills']) {
    const sum = Object.values(trip.counterDays).reduce((n, day) => n + day[key], 0);
    assert.equal(sum, trip.counters[key], key);
    assert.ok(todayCount(trip, key, DEMO_TODAY) > 0, `today is 0 for ${key}`);
  }
});

test('a trip saved by an older version (no extra answers, no counterDays) still loads and works', () => {
  // What a phone saved before this version: none of the new fields.
  const old = {
    version: 1,
    consent: { parentOk: true, understood: true, at: '2026-12-10T08:00:00.000Z' },
    trip: {
      code: 'RC-4F7K',
      createdAt: '2026-12-12T08:00:00.000Z',
      plan: { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 },
      planResult: { totalLitres: 70.4, jugs: 4 },
      baseline: { people: 4, days: 2, bottles: 36, sureness: 'counted' },
      counters: { bottlesOpened: 9, jugFills: 41 },
      end: { actualPeople: 4, actualDays: 2, bottlesInRubbish: 8, jugsUsed: 3, refilledDuringTrip: false, refillPlace: '', useAgain: 'yes', annoying: '', other: '', finishedAt: '2026-12-13T14:00:00.000Z' },
    },
    pastTrips: [],
  };
  const state = loadState(fakeStorage({ [STORAGE_KEY]: JSON.stringify(old) }));
  assert.deepEqual(state, old);
  const r = tripResults(state.trip);
  assert.equal(r.claimHeld, true);
  assert.equal(r.changePct, -77);
  const cells = toCsvRow(state.trip, r).split(',');
  assert.equal(cells.length, CSV_COLUMNS.length);
  assert.deepEqual(cells.slice(27), ['', '', '', '', '', '', '']);
  assert.doesNotMatch(toShareText(state.trip, r), /NaN|Infinity|undefined|null/);
  assert.equal(todayCount(state.trip, 'jugFills', '2026-12-13'), 0);
});

test('two tabs: each takes in what the other saved, and the same trip stays the same object', () => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const a = createStore({ storage });
  a.state.trip = { code: 'RC-AAAA', counters: { bottlesOpened: 0, jugFills: 4 } };
  a.save();
  const b = createStore({ storage });
  assert.equal(b.sync(), false, 'nothing new');
  const tripInB = b.state.trip;
  a.state.trip.counters.jugFills = 5;
  a.state.trip.end = { bottlesInRubbish: 2 };
  a.save();
  assert.equal(a.sync(), false, 'its own save is not news');
  assert.equal(b.sync(), true);
  assert.equal(b.state.trip, tripInB);
  assert.equal(b.state.trip.counters.jugFills, 5);
  assert.deepEqual(b.state.trip.end, { bottlesInRubbish: 2 });
  a.clearAll();
  assert.equal(b.sync(), true);
  assert.equal(b.state.trip, null, 'deleted in one tab is gone in the other');
  assert.equal(createStore({ demo: true, storage }).sync(), false);
});

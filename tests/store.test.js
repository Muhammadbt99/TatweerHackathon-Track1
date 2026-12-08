import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY, emptyState, loadState, saveState, createStore, makeDemoState,
} from '../src/store.js';
import { tripResults } from '../src/trip.js';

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

// Checks on the small saved things (language, feature boxes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKeyStore, KEY_PREFIX } from '../src/ui/storage.js';

// A pretend localStorage that remembers every call.
function fakeStorage(start = {}) {
  const data = new Map(Object.entries(start));
  const calls = [];
  return {
    data,
    calls,
    get length() { return data.size; },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => { calls.push(['get', k]); return data.has(k) ? data.get(k) : null; },
    setItem: (k, v) => { calls.push(['set', k]); data.set(k, String(v)); },
    removeItem: (k) => { calls.push(['remove', k]); data.delete(k); },
  };
}

test('keys are saved under "refillcamp."', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ storage });
  assert.equal(keys.set('lang', 'ar'), true);
  assert.equal(storage.data.get(`${KEY_PREFIX}lang`), '"ar"');
  assert.equal(keys.get('lang'), 'ar');
  assert.equal(keys.get('missing', 'en'), 'en');
});

test('each feature gets its own box', () => {
  const storage = fakeStorage();
  const box = createKeyStore({ storage }).forFeature('challenge');
  box.set({ badges: 2 });
  assert.equal(storage.data.get('refillcamp.feature.challenge'), '{"badges":2}');
  assert.deepEqual(box.get(), { badges: 2 });
  box.remove();
  assert.equal(box.get('none'), 'none');
});

test('demo mode never touches the phone\'s storage', () => {
  const storage = fakeStorage({ 'refillcamp.lang': '"en"' });
  const keys = createKeyStore({ demo: true, storage });
  keys.set('lang', 'ar');
  assert.equal(keys.get('lang'), 'ar'); // kept in memory for this visit
  keys.forFeature('example').set(5);
  assert.equal(keys.clearAll(), false);
  assert.deepEqual(storage.calls, []);
  assert.equal(storage.data.get('refillcamp.lang'), '"en"');
});

test('delete all removes every Refill Camp key and nothing else', () => {
  const storage = fakeStorage({
    'refillcamp.v1': '{}',
    'refillcamp.lang': '"en"',
    'refillcamp.feature.challenge': '1',
    'someone.else': 'keep me',
  });
  assert.equal(createKeyStore({ storage }).clearAll(), true);
  assert.deepEqual([...storage.data.keys()], ['someone.else']);
});

test('broken saved data gives the fallback instead of crashing', () => {
  const storage = fakeStorage({ 'refillcamp.lang': '{not json' });
  assert.equal(createKeyStore({ storage }).get('lang', 'en'), 'en');
});

test('blocked storage (private browsing) still works for this visit', () => {
  const keys = createKeyStore({ storage: null });
  assert.equal(keys.set('lang', 'ar'), true);
  assert.equal(keys.get('lang'), 'ar');
});

// Checks on "Before you drive home" (src/features/leave/): the items and
// their words in both languages, the sources, the ticks saved per trip
// code, example mode never writing, and the "3 of 7 done" text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import leave, { countText } from '../src/features/leave/index.js';
import { SAVED_KEY, ITEMS, SOURCES, readTicks, withTick, loadTicks, saveTick, allDone } from '../src/features/leave/leave.js';
import { featureProblems } from '../src/ui/features.js';
import { createKeyStore } from '../src/ui/storage.js';
import { STRINGS, addStrings, setLanguage } from '../src/strings.js';

// Runs `fn` with the feature's words loaded. Only the words added here are
// taken away again, so the registry checks still see each word added once.
function withWords(fn) {
  const added = Object.entries(leave.strings).map(([lang, table]) => {
    const missing = Object.fromEntries(Object.entries(table).filter(([key]) => !(key in STRINGS[lang])));
    addStrings(lang, missing);
    return [lang, Object.keys(missing)];
  });
  try {
    return fn();
  } finally {
    setLanguage('en');
    for (const [lang, keys] of added) for (const key of keys) delete STRINGS[lang][key];
  }
}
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

const { en, ar } = leave.strings;
const folder = new URL('../src/features/leave/', import.meta.url);

test('the feature is valid and adds the arrival photo and one card to the Camp tab, and no screen', () => {
  assert.deepEqual(featureProblems(leave), []);
  assert.equal(leave.id, 'leave');
  assert.deepEqual(leave.campWidgets.map((w) => w.id), ['leave-arrive', 'leave']);
  assert.deepEqual(leave.campAlerts.map((w) => w.id), ['leave-wind']);
  assert.deepEqual(leave.resultsWidgets.map((w) => w.id), ['leave-result', 'leave-own']);
  assert.equal(leave.screens, undefined);
});

// Short enough to finish while packing up. 8 since the camp study added broken gear.
test('5 to 8 items, each with a title and a reason in English and Arabic', () => {
  assert.ok(ITEMS.length >= 5 && ITEMS.length <= 8, `${ITEMS.length} items`);
  for (const item of ITEMS) {
    for (const part of ['item', 'why']) {
      const key = `leave.${part}.${item.id}`;
      assert.ok(en[key]?.trim(), `no English for ${key}`);
      assert.ok(ar[key]?.trim(), `no Arabic for ${key}`);
    }
  }
});

test('English and Arabic have the same keys and the same {placeholders}', () => {
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const key of Object.keys(en)) assert.equal(holes(ar[key]), holes(en[key]), key);
});

// The core check on t('...') keys only knows registered features, and this
// feature writes say('...') instead, so its keys are checked here.
test('every say("...") key used in the feature exists in both languages', () => {
  let count = 0;
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.js'))) {
    const code = readFileSync(new URL(name, folder), 'utf8').replace(/\/\/.*$/gm, '');
    for (const m of code.matchAll(/\bsay\('([a-zA-Z0-9.]+)'/g)) {
      assert.ok(`leave.${m[1]}` in en, `${name} uses missing English: leave.${m[1]}`);
      assert.ok(`leave.${m[1]}` in ar, `${name} uses missing Arabic: leave.${m[1]}`);
      count += 1;
    }
  }
  assert.ok(count >= 8, 'expected the feature to use its words');
});

test('the Arabic has no English letters and uses the glossary words', () => {
  for (const [key, text] of Object.entries(ar)) {
    assert.equal(text.replace(/\{\w+\}/g, '').match(/[A-Za-z]+/g), null, `${key} has English`);
    assert.doesNotMatch(text, /زجاج(ة|ات)|عبوات? كبيرة|سلة النفايات|نفاياتكم|"/, key);
  }
});

test('every source has a title, a web address and the date it was checked', () => {
  const ids = SOURCES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'a source id is used twice');
  for (const s of SOURCES) {
    assert.ok(s.title?.trim() && s.site?.trim(), s.id);
    assert.match(s.url, /^https:\/\/[^\s]+$/, `${s.id} url`);
    assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/, `${s.id} checked date`);
    assert.ok(!Number.isNaN(Date.parse(s.checked)), `${s.id} checked date`);
  }
});

test('every item rests on a known source, or is marked a team choice', () => {
  const ids = SOURCES.map((s) => s.id);
  for (const item of ITEMS) {
    if (item.teamChoice) continue;
    assert.ok(item.sources.length > 0, `${item.id} has no source and is not a team choice`);
    for (const id of item.sources) assert.ok(ids.includes(id), `${item.id}: unknown source ${id}`);
  }
  // Every source is used by at least one item.
  for (const id of ids) assert.ok(ITEMS.some((item) => item.sources.includes(id)), `${id} is not used`);
  // The note under the sources says "the last one" is a team choice.
  assert.deepEqual(ITEMS.filter((item) => item.teamChoice).map((item) => item.id), [ITEMS.at(-1).id]);
});

test('ticks are saved per trip code: a new trip starts with nothing ticked', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ storage });
  assert.deepEqual(loadTicks(keys, 'RC-AAAA'), []);
  assert.ok(saveTick(keys, 'RC-AAAA', 'fire', true));
  assert.ok(saveTick(keys, 'RC-AAAA', 'rubbish', true));
  assert.deepEqual(loadTicks(keys, 'RC-AAAA'), ['rubbish', 'fire'], 'kept in the items\' order');
  // After a reload (a new key store on the same phone) they are still there.
  assert.deepEqual(loadTicks(createKeyStore({ storage }), 'RC-AAAA'), ['rubbish', 'fire']);
  assert.ok(storage.memory.has(`refillcamp.${SAVED_KEY}`));
  // Another trip starts empty, and ticking it forgets the old trip.
  assert.deepEqual(loadTicks(keys, 'RC-BBBB'), []);
  saveTick(keys, 'RC-BBBB', 'walk', true);
  assert.deepEqual(loadTicks(keys, 'RC-BBBB'), ['walk']);
  assert.deepEqual(loadTicks(keys, 'RC-AAAA'), []);
  // Unticking.
  saveTick(keys, 'RC-BBBB', 'walk', false);
  assert.deepEqual(loadTicks(keys, 'RC-BBBB'), []);
});

test('broken or strange saved data reads as nothing ticked', () => {
  for (const saved of [null, 'x', 3, [], {}, { code: 'RC-AAAA' }, { code: 'RC-AAAA', ticked: 'fire' }]) {
    assert.deepEqual(readTicks(saved, 'RC-AAAA'), []);
  }
  assert.deepEqual(readTicks({ code: 'RC-AAAA', ticked: ['fire', 'nope', 'fire'] }, 'RC-AAAA'), ['fire']);
  assert.deepEqual(readTicks({ code: 'RC-AAAA', ticked: ['fire'] }, ''), []);
  assert.deepEqual(withTick(null, 'RC-AAAA', 'nope', true), { code: 'RC-AAAA', ticked: [] });
});

test('example mode never writes to the phone', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ demo: true, storage });
  assert.ok(saveTick(keys, 'RC-DEMO', 'fire', true));
  assert.deepEqual(loadTicks(keys, 'RC-DEMO'), ['fire']); // kept in memory for this visit
  assert.equal(storage.memory.size, 0);
});

test('the card says "3 of 7 done", then thanks the family when all are ticked', () => withWords(() => {
  const total = ITEMS.length;
  setLanguage('en');
  assert.equal(countText([]), `0 of ${total} done`);
  assert.equal(countText(ITEMS.slice(0, 3).map((i) => i.id)), `3 of ${total} done`);
  const all = ITEMS.map((i) => i.id);
  assert.ok(allDone(all));
  assert.equal(countText(all), en['leave.cardDone']);
  try {
    setLanguage('ar');
    assert.equal(countText(ITEMS.slice(0, 3).map((i) => i.id)), `3 من ${total} تمّت`);
  } finally {
    setLanguage('en');
  }
}));

test('the feature never touches the trip', () => {
  const code = readFileSync(new URL('index.js', folder), 'utf8') + readFileSync(new URL('leave.js', folder), 'utf8');
  const noComments = code.replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(noComments, /ctx\.save\(|tapCounter|trip\.(counters|end|plan)|ctx\.trip\.\w+\s*=/);
});

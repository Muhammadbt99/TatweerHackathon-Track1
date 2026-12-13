// Checks on the packing list (src/features/pack/): the list comes from the
// trip's plan, the empty state, ticks saved per trip code, the count words,
// the trip is never changed, and the feature's words in both languages.
//
// Until the lead adds "pack" to src/features/registry.js, the core string
// and Arabic tests can't see this feature, so its words are checked here too.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import pack from '../src/features/pack/index.js';
import {
  SAVED_KEY, packList, itemWords, reminderWords, normalize, ticksFor, withTick, packedCount, countWords, campWords,
} from '../src/features/pack/list.js';
import { featureProblems } from '../src/ui/features.js';
import { pickScreen } from '../src/ui/routes.js';
import { createKeyStore } from '../src/ui/storage.js';
import { planWater } from '../src/plan.js';
import { createTrip } from '../src/trip.js';
import { CONSTANTS } from '../src/constants.js';
import { STRINGS, addStrings, setLanguage, t } from '../src/strings.js';
import en from '../src/lang/en.js';

// Runs `fn` with the feature's words loaded and the app in one language.
// Only the words it added are taken away again, so other test files that
// load the features themselves are not disturbed.
function inLanguage(code, fn) {
  const added = Object.entries(pack.strings).map(([lang, table]) => {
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

function makeTrip(code, plan = { people: 5, days: 2, weather: 'hot', cooking: true, washing: true, extraLitresPerPersonDay: 0 }) {
  return createTrip({ code, plan, planResult: planWater(plan), now: '2026-12-11T08:00:00.000Z' });
}

const byId = (list, id) => list.find((item) => item.id === id);

// --- the feature itself -----------------------------------------------------------------

test('the packing list is a valid feature with a screen, a menu row and widgets', () => {
  assert.deepEqual(featureProblems(pack), []);
  assert.deepEqual(pack.screens.map((s) => s.id), ['pack']);
  assert.deepEqual(pack.menuItems.map((m) => m.screen), ['pack']);
  assert.deepEqual(pack.campWidgets.map((w) => w.id), ['pack-promise', 'pack-camp']);
  assert.equal(pack.planWidgets.length, 1);
});

test('#pack needs consent (it saves ticks), and opens with it', () => {
  assert.ok(!pack.screens.some((s) => s.open), 'the packing list saves ticks, so it must not be open before consent');
  const extraIds = pack.screens.map((s) => s.id);
  assert.equal(pickScreen('pack', { consent: true, trip: null, extraIds, openIds: [] }), 'pack');
  assert.equal(pickScreen('pack', { consent: false, trip: null, extraIds, openIds: [] }), 'start');
});

// --- the list ---------------------------------------------------------------------------

test('the list comes from the plan: jugs and litres from planResult, cups from plan.people', () => {
  const trip = makeTrip('RC-4F7K');
  const list = packList(trip);
  assert.ok(list.length >= 6 && list.length <= 8, 'keep it short: 6 to 8 things');
  assert.deepEqual(list.map((item) => item.id), ['jugs', 'pump', 'cups', 'handle', 'bags', 'shade']);
  assert.equal(byId(list, 'jugs').vars.n, trip.planResult.jugs);
  assert.equal(byId(list, 'jugs').vars.litres, trip.planResult.jugLitres);
  assert.equal(byId(list, 'jugs').vars.litres, CONSTANTS.jugLitres.value);
  assert.equal(byId(list, 'jugs').vars.total, trip.planResult.totalLitres);
  assert.equal(byId(list, 'cups').vars.n, trip.plan.people);
  // No other numbers: the pump, handle and shade have none. The bags are days + 1.
  for (const id of ['pump', 'handle', 'shade']) assert.deepEqual(byId(list, id).vars, {}, id);
  assert.deepEqual(byId(list, 'bags').vars, { n: trip.plan.days + 1 });
});

test('the words show the plan\'s numbers', () => {
  const trip = makeTrip('RC-4F7K'); // 5 people, 2 days, hot: 104.5 L, 6 jugs
  assert.equal(trip.planResult.jugs, 6);
  const list = packList(trip);
  inLanguage('en', () => {
    assert.deepEqual(itemWords(byId(list, 'jugs')), { label: 'Big jugs (18.9 L each), filled: 6', hint: '104.5 L of water in all, from your plan.' });
    assert.equal(itemWords(byId(list, 'cups')).label, 'Steel cups: 5');
    assert.deepEqual(itemWords(byId(list, 'bags')), { label: 'Rubbish bags: 3', hint: 'One for each day, plus one spare.' });
    assert.match(reminderWords(), /not banned/);
    assert.match(reminderWords(), new RegExp(`${Math.round(CONSTANTS.reserve.value * 100)}% for spills`));
  });
  inLanguage('ar', () => {
    assert.equal(itemWords(byId(list, 'jugs')).label, 'جالونات كبيرة مملوءة (سعة كل منها 18.9\u00A0لتر): 6');
    assert.equal(itemWords(byId(list, 'cups')).label, 'أكواب معدنية: 5');
  });
});

test('no trip (or a trip without a plan) gives no list, so the screen shows the empty state', () => {
  for (const trip of [null, undefined, {}, { code: 'RC-4F7K' }, { code: 'RC-4F7K', plan: { people: 4 }, planResult: null },
    { code: 'RC-4F7K', plan: { people: 0 }, planResult: { jugs: 3, jugLitres: 18.9, totalLitres: 50 } },
    { code: 'RC-4F7K', plan: { people: 4 }, planResult: { jugs: Number.NaN, jugLitres: 18.9, totalLitres: 50 } }]) {
    assert.equal(packList(trip), null, JSON.stringify(trip));
  }
  inLanguage('en', () => {
    for (const key of ['pack.emptyTitle', 'pack.empty', 'pack.emptyButton']) assert.notEqual(t(key), key);
  });
});

test('building the list and ticking never change the trip', () => {
  const trip = makeTrip('RC-4F7K');
  const before = JSON.stringify(trip);
  const list = packList(trip);
  const keys = createKeyStore({ demo: true });
  keys.set(SAVED_KEY, withTick(keys.get(SAVED_KEY), trip.code, 'jugs', true));
  inLanguage('en', () => {
    countWords(list, ticksFor(keys.get(SAVED_KEY), trip.code));
    for (const item of list) itemWords(item);
  });
  assert.equal(JSON.stringify(trip), before);
});

// --- the ticks --------------------------------------------------------------------------

test('ticks are kept per trip code, so a new trip starts with no ticks', () => {
  const keys = createKeyStore({ demo: true });
  let saved = keys.get(SAVED_KEY);
  saved = withTick(saved, 'RC-AAAA', 'jugs', true);
  saved = withTick(saved, 'RC-AAAA', 'pump', true);
  saved = withTick(saved, 'RC-AAAA', 'pump', true); // twice: still once
  assert.ok(keys.set(SAVED_KEY, saved));
  assert.deepEqual(ticksFor(keys.get(SAVED_KEY), 'RC-AAAA'), ['jugs', 'pump']);
  assert.deepEqual(ticksFor(keys.get(SAVED_KEY), 'RC-BBBB'), [], 'a new trip has no ticks');

  saved = withTick(keys.get(SAVED_KEY), 'RC-BBBB', 'cups', true);
  saved = withTick(saved, 'RC-AAAA', 'jugs', false);
  keys.set(SAVED_KEY, saved);
  assert.deepEqual(ticksFor(keys.get(SAVED_KEY), 'RC-AAAA'), ['pump']);
  assert.deepEqual(ticksFor(keys.get(SAVED_KEY), 'RC-BBBB'), ['cups']);
});

test('broken saved ticks never crash: they become no ticks', () => {
  for (const junk of [null, undefined, 'pack', 42, [], { 'RC-AAAA': 'jugs' }]) {
    assert.deepEqual(ticksFor(junk, 'RC-AAAA'), [], JSON.stringify(junk));
  }
  assert.deepEqual(normalize({ 'RC-AAAA': ['jugs', 3, null, 'jugs'] }), { 'RC-AAAA': ['jugs'] });
});

test('when the plan changes, the ticks stay and the jug line shows the new number', () => {
  const trip = makeTrip('RC-4F7K');
  const ticks = ticksFor(withTick({}, trip.code, 'jugs', true), trip.code);
  const bigger = { ...trip.plan, people: 10 };
  const changed = { ...trip, plan: bigger, planResult: planWater(bigger) };
  assert.ok(changed.planResult.jugs > trip.planResult.jugs);
  const list = packList(changed);
  assert.equal(byId(list, 'jugs').vars.n, changed.planResult.jugs);
  assert.equal(byId(list, 'cups').vars.n, 10);
  assert.equal(packedCount(list, ticks), 1);
});

test('the count words: "4 of 6 packed", and old ids are not counted', () => {
  const list = packList(makeTrip('RC-4F7K'));
  inLanguage('en', () => {
    assert.equal(countWords(list, []), '0 of 6 packed');
    assert.equal(countWords(list, ['jugs', 'pump', 'cups', 'bags']), '4 of 6 packed');
    assert.equal(countWords(list, ['jugs', 'gone-thing']), '1 of 6 packed');
    assert.equal(campWords(list, ['jugs', 'pump', 'cups', 'bags']), 'Packing list: 4 of 6 packed');
  });
  inLanguage('ar', () => {
    assert.equal(countWords(list, ['jugs', 'pump']), 'جاهز 2 من 6');
  });
});

// --- the words in both languages ---------------------------------------------------------

const english = pack.strings.en;
const arabic = pack.strings.ar;
const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('every English word has Arabic with the same {placeholders}, and the other way round', () => {
  assert.deepEqual(Object.keys(arabic).sort(), Object.keys(english).sort());
  for (const [key, text] of Object.entries(english)) {
    assert.equal(holes(arabic[key]), holes(text), `placeholders differ for ${key}`);
  }
  for (const key of Object.keys(en)) assert.ok(!key.startsWith('pack.'), `core word ${key} would clash with the feature`);
});

test('the Arabic follows docs/arabic-glossary.md', () => {
  const NOT_OUR_WORDS = [/زجاج(ة|ات)/, /عبوات? كبيرة/, /ادّ?عاء/, /سلة النفايات|نفاياتكم/, /(^|\s)اعدّوا/, /"/];
  for (const [key, text] of Object.entries(arabic)) {
    const latin = text.replace(/\{\w+\}/g, '').replace(/Refill\s+Camp/g, '').match(/[A-Za-z]+/g);
    assert.equal(latin, null, `${key} has English: ${latin?.join(' ')}`);
    assert.doesNotMatch(text, /(\d|\})[ \t](لتر|لترات|درهم|مل|درجة|كم|°م)(?=[\s.,،)]|$)/, `${key}: use \\u00A0 between the number and its unit`);
    for (const pattern of NOT_OUR_WORDS) assert.doesNotMatch(text, pattern, `${key}: not the glossary's word`);
  }
  assert.match(arabic['pack.item.jugs'], /جالون/);
  assert.match(arabic['pack.item.jugs'], /\{litres\} لتر/);
});

// The core test that every t('...') key exists can't see this feature until it is
// registered, and these files use say('...') and item keys. So check them here.
test('every word the packing list uses exists in both languages', () => {
  const folder = new URL('../src/features/pack/', import.meta.url);
  const used = new Set();
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.js') && !n.startsWith('strings.'))) {
    const code = readFileSync(new URL(name, folder), 'utf8');
    for (const m of code.matchAll(/\bsay\('([a-zA-Z.]+)'/g)) used.add(`pack.${m[1]}`);
    for (const m of code.matchAll(/'(pack\.[a-zA-Z.]+)'/g)) used.add(m[1]);
  }
  for (const item of packList(makeTrip('RC-4F7K'))) {
    used.add(item.key);
    if (item.hintKey) used.add(item.hintKey);
  }
  assert.ok(used.size > 15, 'expected many words');
  for (const key of used) {
    assert.ok(key in english, `missing English: ${key}`);
    assert.ok(key in arabic, `missing Arabic: ${key}`);
  }
});

describe('your own things on the packing list', async () => {
  const { OWN_MAX, OWN_LENGTH, cleanText, normalizeOwn, ownItems, withOwn, withoutOwn } = await import('../src/features/pack/list.js');

  test('a thing is added once, tidied, and gets a new id', () => {
    const one = withOwn([], '  Prayer   mat ');
    assert.deepEqual(one, [{ id: 'own-1', text: 'Prayer mat' }]);
    const two = withOwn(one, 'Phone charger');
    assert.equal(two[1].id, 'own-2');
    assert.equal(withOwn(two, 'prayer MAT'), null, 'the same thing twice');
    assert.equal(withOwn(two, '   '), null, 'empty');
    assert.equal(cleanText('x'.repeat(200)).length, OWN_LENGTH);
  });

  test('removing a thing never lets its id come back for a new one', () => {
    const saved = withOwn(withOwn([], 'A'), 'B');
    const left = withoutOwn(saved, 'own-1');
    assert.deepEqual(left, [{ id: 'own-2', text: 'B' }]);
    assert.equal(withOwn(left, 'C')[1].id, 'own-3');
  });

  test('the list has a limit, and broken saved data is cleaned', () => {
    let saved = [];
    for (let i = 0; i < OWN_MAX; i += 1) saved = withOwn(saved, `Thing ${i}`);
    assert.equal(withOwn(saved, 'One more'), null);
    assert.deepEqual(normalizeOwn('nonsense'), []);
    assert.deepEqual(normalizeOwn([{ id: 'own-1', text: 'Ok' }, { id: 'jugs', text: 'Bad id' }, { id: 'own-1', text: 'Twice' }, null, { id: 'own-2', text: '  ' }]),
      [{ id: 'own-1', text: 'Ok' }]);
  });

  test('own things show their own words and count with the rest', () => {
    const items = ownItems([{ id: 'own-1', text: 'Prayer mat' }]);
    assert.deepEqual(itemWords(items[0]), { label: 'Prayer mat', hint: null });
    const list = [...packList(makeTrip('RC-4F7K')), ...items];
    assert.equal(packedCount(list, ['own-1']), 1);
    assert.equal(list.at(-1).id, 'own-1');
  });
});

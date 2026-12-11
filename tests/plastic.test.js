// Checks on "plastic saved" (src/features/plastic/): fewer small bottles x
// the sourced weight of one 500 ml bottle, rounded for people to read;
// nothing shown when there are not fewer bottles; the same words in English
// and Arabic; and a complete source row.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { tripResults } from '../src/trip.js';
import { STRINGS, addStrings, setLanguage, t } from '../src/strings.js';
import { featureProblems } from '../src/ui/features.js';
import plastic from '../src/features/plastic/index.js';
import en from '../src/features/plastic/strings.en.js';
import ar from '../src/features/plastic/strings.ar.js';
import { BOTTLE_GRAMS, plasticSavedGrams, roundWeight, plasticLine, plasticHint } from '../src/features/plastic/weight.js';

// A finished trip, run through the app's real results maths (src/trip.js).
function results({ before, now }) {
  return tripResults({
    plan: { people: now.people, days: now.days, weather: 'normal' },
    baseline: before,
    counters: { bottlesOpened: now.bottles },
    end: { actualPeople: now.people, actualDays: now.days, bottlesInRubbish: now.bottles },
  });
}

// Runs `fn` with the feature's words loaded and the app in one language.
// Only the words it added are taken away again.
function inLanguage(code, fn) {
  const added = Object.entries(plastic.strings).map(([lang, table]) => {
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

const family = { people: 4, days: 2 };
const fewer = results({ before: { ...family, bottles: 36 }, now: { ...family, bottles: 8 } }); // 28 fewer

describe('the maths', () => {
  test('fewer small bottles x the weight of one bottle', () => {
    assert.equal(fewer.bottlesAvoided, 28);
    assert.equal(plasticSavedGrams(fewer), 28 * BOTTLE_GRAMS);
    assert.equal(plasticSavedGrams({ bottlesAvoided: 1 }), BOTTLE_GRAMS);
  });

  test('nothing when there are not fewer bottles or we cannot know', () => {
    const same = results({ before: { ...family, bottles: 8 }, now: { ...family, bottles: 8 } });
    const more = results({ before: { ...family, bottles: 8 }, now: { ...family, bottles: 12 } });
    const noBaseline = results({ before: null, now: { ...family, bottles: 5 } });
    // % fewer per person per day, but 0 bottles fewer on this trip.
    const fewerNoneAvoided = results({ before: { people: 1, days: 10, bottles: 4 }, now: { people: 2, days: 3, bottles: 2 } });
    assert.ok(fewerNoneAvoided.changePct < 0);
    for (const r of [same, more, noBaseline, fewerNoneAvoided, {}, null, undefined, { bottlesAvoided: 2.5 }]) {
      assert.equal(plasticSavedGrams(r), null);
      assert.equal(plasticLine(r), null);
      assert.equal(plastic.resultsWidgets[0].render({ results: r }), null);
    }
  });
});

describe('rounding', () => {
  test('nearest 10 g under 1 kg', () => {
    assert.deepEqual(roundWeight(13), { n: 10, unit: 'g' });
    assert.deepEqual(roundWeight(364), { n: 360, unit: 'g' });
    assert.deepEqual(roundWeight(365), { n: 370, unit: 'g' });
    assert.deepEqual(roundWeight(994), { n: 990, unit: 'g' });
  });

  test('kg with one decimal from 1 kg, picked after rounding', () => {
    assert.deepEqual(roundWeight(995), { n: 1, unit: 'kg' });
    assert.deepEqual(roundWeight(1001), { n: 1, unit: 'kg' });
    assert.deepEqual(roundWeight(1560), { n: 1.6, unit: 'kg' });
    assert.deepEqual(roundWeight(12345), { n: 12.3, unit: 'kg' });
  });

  test('nothing for no weight', () => {
    for (const g of [0, -13, 4, null, undefined, NaN, Infinity, '410']) assert.equal(roundWeight(g), null);
  });
});

describe('the words', () => {
  test('English', () => {
    inLanguage('en', () => {
      assert.equal(plasticLine(fewer), 'That is about 360 g of plastic you did not throw away.'); // 28 x 13 = 364 g
      assert.equal(plasticLine({ bottlesAvoided: 120 }), 'That is about 1.6 kg of plastic you did not throw away.'); // 1560 g
      assert.equal(plasticLine({ bottlesAvoided: 77 }), 'That is about 1 kg of plastic you did not throw away.'); // 1001 g
      assert.equal(plasticHint(), 'An estimate, if the bottles were 500 ml: one empty 500 ml bottle weighs about 13 g.');
      assert.equal(t('plastic.src.bottle.value', { v: '13' }), '13 g');
    });
  });

  test('Arabic, with a no-break space before each unit', () => {
    inLanguage('ar', () => {
      assert.equal(plasticLine(fewer), 'أي نحو 360 غرام من البلاستيك لم ترموه.');
      assert.equal(plasticLine({ bottlesAvoided: 120 }), 'أي نحو 1.6 كيلوغرام من البلاستيك لم ترموه.');
      assert.equal(plasticHint(), 'تقدير، إذا كانت العبوات بسعة 500 مل: تزن العبوة الفارغة بسعة 500 مل نحو 13 غرام.');
    });
  });

  test('both languages have the same keys and the same {placeholders}', () => {
    const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(Object.keys(ar), Object.keys(en));
    for (const [key, text] of Object.entries(en)) {
      assert.deepEqual(holes(ar[key]), holes(text), key);
      assert.ok(key.startsWith('plastic.'), key);
      assert.doesNotMatch(ar[key], /(\d|\})[ \t](غرام|كيلوغرام|مل)/, `${key}: use \\u00A0 before the unit`);
    }
  });
});

describe('the feature', () => {
  test('has no problems and one Result tab widget', () => {
    assert.deepEqual(featureProblems(plastic), []);
    assert.deepEqual(plastic.resultsWidgets.map((w) => w.id), ['plastic']);
  });

  test('the source row is complete and holds the number the maths uses', () => {
    assert.equal(plastic.sources.length, 1);
    const row = plastic.sources[0];
    assert.equal(row.value, BOTTLE_GRAMS);
    assert.equal(row.basis, 'source');
    assert.match(row.url, /^https:\/\//);
    assert.match(row.checked, /^\d{4}-\d{2}-\d{2}$/);
    for (const key of ['source', 'where']) assert.ok(row[key].trim().length > 0, key);
    assert.match(row.where, /13 grams/); // the quote holds the number
    for (const key of ['labelKey', 'valueKey', 'noteKey']) {
      assert.ok(row[key] in en, `${key} ${row[key]} has English`);
      assert.ok(row[key] in ar, `${key} ${row[key]} has Arabic`);
    }
    // The Sources screen fills {v} only in the value, never in the label or note.
    for (const table of [en, ar]) {
      assert.doesNotMatch(table[row.labelKey], /\{/);
      assert.doesNotMatch(table[row.noteKey], /\{/);
    }
  });
});

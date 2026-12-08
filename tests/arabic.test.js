// Checks on the Arabic version: every word is translated, plural forms and
// units are right, no English slips into the Arabic words, the language
// switch turns the page right-to-left, and the pictures and number boxes
// work the same in both languages.
// (The words on the finished page are also checked in a browser with
// tools/check-arabic.html, because these tests have no browser.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';
import { FEATURES } from '../src/features/registry.js';
import { t, plural, setLanguage, getLanguage, formatNumber, formatMoney, formatDate } from '../src/strings.js';
import { startLanguage, applyLanguage, otherLanguage } from '../src/ui/language.js';
import { createKeyStore } from '../src/ui/storage.js';
import { avoidedStat, savedStat, statLook } from '../src/screens/results.js';
import { layout } from '../src/screens/plan-jugs.js';

// Runs `fn` with the app in one language, then goes back to English.
function inLanguage(code, fn) {
  try {
    setLanguage(code);
    return fn();
  } finally {
    setLanguage('en');
  }
}

// Core words that may show in English on purpose, with the reason.
// Empty: every core word has Arabic.
const ENGLISH_ON_PURPOSE = {};

// English that may appear inside Arabic words: the {placeholders}, the
// app's name, the team's name (TechNebula, on the share card), trip codes
// like RC-4F7K (a code, typed exactly as shown), and two names the weather
// credit must keep exactly as they are: the website Open-Meteo.com and its
// licence, CC BY 4.0.
const ALLOWED_LATIN = [
  /\{\w+\}/g, /Refill\s+Camp/g, /TechNebula/g, /RC-\u2060?[A-Z0-9]{4}/g,
  /Open-Meteo(\.com)?/g, /CC BY 4\.0/g,
];
const latinIn = (text) => ALLOWED_LATIN.reduce((rest, name) => rest.replace(name, ''), text).match(/[A-Za-z]+/g);

const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('every English core word has Arabic (or a reason why not)', () => {
  const missing = Object.keys(en).filter((key) => !(key in ar) && !(key in ENGLISH_ON_PURPOSE));
  assert.deepEqual(missing, [], `add these to src/lang/ar.js: ${missing.join(', ')}`);
  for (const [key, text] of Object.entries(ar)) {
    assert.equal(typeof text, 'string', key);
    assert.ok(text.trim().length > 0, `empty Arabic word: ${key}`);
  }
});

// The {placeholders} must match, so the app can fill them in. One exception:
// Arabic ".one" and ".two" plural forms may leave out {n}, because the word
// itself says the number (رحلة واحدة = "1 trip", يومان = "2 days").
function assertSameHoles(where, key, arabic, english) {
  const want = /\.(one|two)$/.test(key) ? holes(english.replace(/\{n\}/g, '')) : holes(english);
  const have = /\.(one|two)$/.test(key) ? holes(arabic.replace(/\{n\}/g, '')) : holes(arabic);
  assert.equal(have, want, `${where}: placeholders differ for ${key}`);
}

test('every core Arabic word has the same {placeholders} as the English', () => {
  for (const [key, text] of Object.entries(ar)) {
    const english = en[key] ?? en[key.replace(/\.(zero|two|few|many)$/, '.other')];
    assert.ok(english !== undefined, `src/lang/ar.js has a word English does not have: ${key}`);
    assertSameHoles('src/lang/ar.js', key, text, english);
  }
});

test('every feature with English words has the same words in Arabic', () => {
  for (const feature of FEATURES) {
    const english = feature.strings?.en ?? {};
    const arabic = feature.strings?.ar ?? {};
    for (const [key, text] of Object.entries(english)) {
      assert.ok(key in arabic, `feature ${feature.id} has no Arabic for ${key}`);
      assertSameHoles(`feature ${feature.id}`, key, arabic[key], text);
    }
    for (const key of Object.keys(arabic)) {
      const base = key.replace(/\.(zero|two|few|many)$/, '.other');
      assert.ok(key in english || base in english, `feature ${feature.id} has Arabic with no English: ${key}`);
    }
  }
});

// ar.js is kept in the same order as en.js, one line per key, so the two
// files can be read side by side. A key written twice would silently hide
// the first one, so the file itself is read here, not only the import.
test('src/lang/ar.js has the keys of en.js in the same order, each once', () => {
  const keysIn = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
    .split(/\r?\n/).map((line) => line.match(/^\s*'([^']+)':/)?.[1]).filter(Boolean);
  const arKeys = keysIn('../src/lang/ar.js');
  const twice = arKeys.filter((key, i) => arKeys.indexOf(key) !== i);
  assert.deepEqual(twice, [], `written twice in ar.js: ${twice.join(', ')}`);
  const enOrder = keysIn('../src/lang/en.js');
  const shared = arKeys.filter((key) => enOrder.includes(key));
  assert.deepEqual(shared, enOrder.filter((key) => arKeys.includes(key)), 'ar.js is not in the same order as en.js');
});

test('the Arabic words have no English in them (except the app name and trip codes)', () => {
  const tables = [['src/lang/ar.js', ar], ...FEATURES.map((f) => [`feature ${f.id}`, f.strings?.ar ?? {}])];
  for (const [where, table] of tables) {
    for (const [key, text] of Object.entries(table)) {
      assert.equal(latinIn(text), null, `${where} ${key} has English: ${latinIn(text)?.join(' ')}`);
    }
  }
});

test('Arabic units are words, and a number never gets split from its unit', () => {
  inLanguage('ar', () => {
    assert.equal(t('common.litres', { n: formatNumber(70.4) }), '70.4\u00A0لتر');
    assert.equal(t('common.aed', { n: formatMoney(23.1) }), '23.10\u00A0درهم');
  });
  // A normal space between a number and its unit lets the line break there
  // ("6.4" at the end of one line, "لتر" on the next). Use \u00A0 instead.
  // The same goes for every feature's Arabic words (km and °C too).
  const tables = [['src/lang/ar.js', ar], ...FEATURES.map((f) => [`feature ${f.id}`, f.strings?.ar ?? {}])];
  for (const [where, table] of tables) {
    for (const [key, text] of Object.entries(table)) {
      assert.doesNotMatch(text, /(\d|\})[ \t](لتر|لترات|درهم|مل|درجة|كم|°م)(?=[\s.,،)]|$)/, `${where} ${key}: use \\u00A0 between the number and its unit`);
    }
  }
});

// One word for each idea, everywhere (docs/arabic-glossary.md). These are
// words a helper once used instead of the chosen one.
const NOT_OUR_WORDS = [
  [/زجاج/, 'a small bottle is عبوة (not زجاجة)'],
  [/عبوات? كبيرة/, 'the big jug is جالون (not عبوة كبيرة)'],
  [/ادّ?عاء/, 'our claim is الفرضية (not ادعاء)'],
  [/سلة النفايات|نفاياتكم/, 'the family\'s rubbish is القمامة'],
  [/(^|\s)اعدّوا/, 'count is عُدّوا (اعدّوا means "get ready")'],
  [/"/, 'quotes in Arabic are « »'],
];

test('the Arabic uses the glossary\'s words everywhere (core and every feature)', () => {
  const tables = [['src/lang/ar.js', ar], ...FEATURES.map((f) => [`feature ${f.id}`, f.strings?.ar ?? {}])];
  for (const [where, table] of tables) {
    for (const [key, text] of Object.entries(table)) {
      for (const [pattern, rule] of NOT_OUR_WORDS) assert.doesNotMatch(text, pattern, `${where} ${key}: ${rule}`);
    }
  }
});

test('Arabic numbers and dates use 0-9 digits', () => {
  inLanguage('ar', () => {
    assert.equal(formatNumber(1234.5), '1,234.5');
    assert.equal(formatMoney(0.99), '0.99');
    assert.equal(formatDate('2026-12-08'), '8 ديسمبر 2026');
    assert.doesNotMatch(formatNumber(-12), /[٠-٩]/);
  });
});

test('Arabic plurals: 1 شخص واحد, 2 شخصان, 3-10 أشخاص, 11+ شخصًا', () => {
  inLanguage('ar', () => {
    const people = (n) => plural('results.people', n, { n: formatNumber(n, 0) });
    const days = (n) => plural('results.days', n, { n: formatNumber(n, 0) });
    assert.equal(people(1), 'شخص واحد');
    assert.equal(people(2), 'شخصان');
    assert.equal(people(3), '3 أشخاص');
    assert.equal(people(10), '10 أشخاص');
    assert.equal(people(11), '11 شخصًا');
    assert.equal(people(30), '30 شخصًا');
    assert.equal(days(1), 'يوم واحد');
    assert.equal(days(2), 'يومان');
    assert.equal(days(7), '7 أيام');
    assert.equal(days(14), '14 يومًا');
    // Every number the app allows gets Arabic words, never the English ones.
    for (let n = 1; n <= 30; n += 1) assert.equal(latinIn(people(n)), null, `people ${n}`);
    for (let n = 1; n <= 14; n += 1) assert.equal(latinIn(days(n)), null, `days ${n}`);
  });
});

test('the language switch sets <html lang> and <html dir>', () => {
  const html = { lang: 'en', dir: 'ltr' }; // stands in for document.documentElement
  try {
    applyLanguage('ar', html);
    assert.deepEqual(html, { lang: 'ar', dir: 'rtl' });
    assert.equal(getLanguage(), 'ar');
    assert.equal(t('plan.title'), ar['plan.title']);
    applyLanguage('en', html);
    assert.deepEqual(html, { lang: 'en', dir: 'ltr' });
    assert.equal(t('plan.title'), en['plan.title']);
    applyLanguage('xx', html); // unknown: English stays
    assert.deepEqual(html, { lang: 'en', dir: 'ltr' });
  } finally {
    setLanguage('en');
  }
});

test('the start language: ?lang= first, then the saved choice, then English', () => {
  assert.equal(startLanguage({ link: 'ar', saved: 'en' }), 'ar');
  assert.equal(startLanguage({ link: 'en', saved: 'ar' }), 'en');
  assert.equal(startLanguage({ link: null, saved: 'ar' }), 'ar');
  assert.equal(startLanguage({ link: 'xx', saved: 'ar' }), 'ar');
  assert.equal(startLanguage({ link: 'xx', saved: 'yy' }), 'en');
  assert.equal(startLanguage(), 'en');
});

test('the language choice is remembered on the phone (but not in demo mode)', () => {
  const memory = new Map();
  const storage = {
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, String(v)),
    removeItem: (k) => memory.delete(k),
    key: (i) => [...memory.keys()][i] ?? null,
    get length() { return memory.size; },
  };
  createKeyStore({ storage }).set('lang', 'ar');
  assert.equal(startLanguage({ saved: createKeyStore({ storage }).get('lang') }), 'ar');
  createKeyStore({ storage, demo: true }).set('lang', 'en');
  assert.equal(createKeyStore({ storage }).get('lang'), 'ar', 'demo mode must not save');
});

test('the swap button offers the other language', () => {
  assert.equal(otherLanguage('en', ['en', 'ar']), 'ar');
  assert.equal(otherLanguage('ar', ['en', 'ar']), 'en');
  assert.equal(otherLanguage('en', ['en']), null);
});

// The results boxes show big numbers, or words in smaller type. This used
// to be decided by looking for 0-9 and "AED" in the text, which made
// "23.10 درهم" look like words. Now it comes from the value itself.
test('results boxes: number or words is decided by the value, in both languages', () => {
  for (const lang of ['en', 'ar']) {
    inLanguage(lang, () => {
      const money = savedStat(19.16);
      assert.equal(money.words, false, `${lang}: money is a number`);
      assert.equal(statLook(19.16, money, 'stat-saved'), 'stat-saved');
      assert.equal(avoidedStat(28).words, false);
      assert.equal(avoidedStat(0).words, false);
      assert.equal(statLook(null, savedStat(null), 'stat-saved'), 'stat-saved is-words is-unknown');
      assert.equal(statLook(-3, savedStat(-3), 'stat-saved'), 'stat-saved is-words is-bad');
      assert.equal(statLook(-5, avoidedStat(-5), 'stat-avoided'), 'stat-avoided is-words is-bad');
      assert.equal(statLook(null, avoidedStat(null), 'stat-avoided'), 'stat-avoided is-words is-unknown');
    });
  }
  inLanguage('ar', () => assert.equal(savedStat(19.16).text, '19.16\u00A0درهم'));
});

test('the jugs fill in reading order: from the right in Arabic', () => {
  for (const count of [1, 3, 7, 13]) {
    const ltr = layout(count, false);
    const rtl = layout(count, true);
    assert.equal(rtl.spots.length, count);
    // Same places, same rows, mirrored order: jug 1 is on the left in
    // English and on the right in Arabic.
    rtl.spots.forEach((spot, i) => {
      assert.equal(spot.y, ltr.spots[i].y);
      const row = ltr.spots.filter((s) => s.y === spot.y).map((s) => s.x).sort((a, b) => a - b);
      assert.ok(row.includes(spot.x), `jug ${i} stays in its row`);
    });
    if (count > 1) assert.ok(rtl.spots[0].x > rtl.spots[1].x, `${count} jugs: jug 1 is right of jug 2 in Arabic`);
    if (count > 1) assert.ok(ltr.spots[0].x < ltr.spots[1].x);
  }
});

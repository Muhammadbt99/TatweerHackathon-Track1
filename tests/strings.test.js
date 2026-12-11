// Checks on the words: every key exists, Arabic can fall back to English,
// and features can't change core words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import {
  STRINGS, LANGUAGES, t, plural, setLanguage, getLanguage, languageInfo, availableLanguages,
  addStrings, formatNumber, formatMoney, formatDate,
} from '../src/strings.js';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';
import { CONSTANTS } from '../src/constants.js';
import { FEATURES } from '../src/features/registry.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

function walk(folder) {
  return readdirSync(new URL(folder, root)).flatMap((name) => {
    const path = `${folder}${name}`;
    return statSync(new URL(path, root)).isDirectory() ? walk(`${path}/`) : [path];
  });
}

// All words the app can know: core English plus every feature's English.
// A feature folder that is not in the registry yet still has its own words.
const allEnglish = { ...en };
for (const feature of FEATURES) Object.assign(allEnglish, feature.strings?.en ?? {});
for (const path of walk('src/features/').filter((p) => p.endsWith('/strings.en.js'))) {
  Object.assign(allEnglish, (await import(new URL(path, root))).default);
}

test('every t("...") key used in the JavaScript exists', () => {
  const files = ['app.js', ...walk('src/').filter((path) => path.endsWith('.js') && !path.startsWith('src/lang/'))];
  let count = 0;
  for (const file of files) {
    for (const m of withoutComments(read(file)).matchAll(/\bt\('([a-zA-Z0-9.\- ]+)'/g)) {
      assert.ok(m[1] in allEnglish, `${file} uses missing string: ${m[1]}`);
      count += 1;
    }
  }
  assert.ok(count > 120, 'expected many t() calls');
});

test('every constant has a label, value, cite and note string', () => {
  for (const key of Object.keys(CONSTANTS)) {
    for (const part of ['label', 'value', 'cite', 'note']) {
      assert.ok(`const.${key}.${part}` in en, `missing const.${key}.${part}`);
    }
    assert.ok(`sources.basis.${CONSTANTS[key].basis}` in en, `missing basis text for ${key}`);
  }
});

test('every sureness choice and every step has words', () => {
  for (const value of ['counted', 'good-guess', 'rough-guess']) assert.ok(`sureness.${value}` in en);
  for (const tab of ['plan', 'camp', 'result']) assert.ok(`tab.${tab}` in en);
});

test('no string is empty', () => {
  for (const [key, value] of Object.entries(en)) {
    assert.equal(typeof value, 'string', key);
    assert.ok(value.trim().length > 0, `empty string: ${key}`);
  }
});

test('t() fills in placeholders and shows unknown keys as the key', () => {
  assert.equal(t('plan.perDayHint', { n: 3 }), '+3 L per person per day');
  assert.equal(t('no.such.key'), 'no.such.key');
});

test('plural() picks "1 day" or "2 days"', () => {
  assert.equal(plural('result.days', 1, { n: 1 }), '1 day');
  assert.equal(plural('result.days', 2, { n: 2 }), '2 days');
  assert.equal(plural('result.people', 1, { n: 1 }), '1 person');
});

test('number, money and date formatting never shows NaN', () => {
  assert.equal(formatNumber(70.4), '70.4');
  assert.equal(formatNumber(1.255, 2), '1.26');
  assert.equal(formatNumber(NaN), 'not entered');
  assert.equal(formatNumber(null), 'not entered');
  assert.equal(formatMoney(23.1), '23.10');
  assert.equal(formatMoney(Infinity), 'not entered');
  assert.equal(formatDate('2026-12-08'), '8 Dec 2026');
  assert.equal(formatDate('junk'), 'not entered');
});

// --- languages ------------------------------------------------------------------

test('Arabic is right-to-left and falls back to English for missing words', () => {
  try {
    assert.equal(setLanguage('ar'), 'ar');
    assert.equal(languageInfo().dir, 'rtl');
    assert.equal(languageInfo().lang, 'ar');
    // A word with no Arabic yet shows in English, never as a blank or a key.
    const missing = Object.keys(en).find((key) => !(key in ar));
    if (missing) assert.equal(t(missing), en[missing]);
    assert.notEqual(t('app.name'), 'app.name');
    // Digits stay 0-9 in Arabic (the locale says nu-latn).
    assert.equal(formatNumber(12), '12');
  } finally {
    setLanguage('en');
  }
  assert.equal(languageInfo().dir, 'ltr');
});

test('an unknown language is ignored (English stays)', () => {
  setLanguage('xx');
  assert.equal(getLanguage(), 'en');
});

test('the language switch only offers languages whose core words exist', () => {
  const offered = availableLanguages();
  assert.ok(offered.includes('en'));
  assert.equal(offered.includes('ar'), Object.keys(ar).length > 0);
  for (const code of Object.keys(LANGUAGES)) {
    assert.match(LANGUAGES[code].dir, /^(ltr|rtl)$/);
    assert.ok(LANGUAGES[code].name);
  }
});

// Arabic has more plural forms than English (zero, two, few, many). Such a
// key may be in ar.js when English has the same word with ".other". In the
// ".zero", ".one" and ".two" forms Arabic may leave out {n} ("يومان" is
// "2 days"), but it may never add a placeholder English doesn't fill in.
const PLURAL_KEY = /^(.+)\.(zero|one|two|few|many|other)$/;

test('Arabic words use the same keys and placeholders as English', () => {
  const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const [key, text] of Object.entries(ar)) {
    const form = PLURAL_KEY.exec(key);
    const twin = key in en ? key : (form && `${form[1]}.other` in en ? `${form[1]}.other` : null);
    assert.ok(twin, `src/lang/ar.js has a key English does not have: ${key}`);
    if (form && ['zero', 'one', 'two'].includes(form[2])) {
      const allowed = holes(en[twin]).split(',');
      for (const hole of holes(text).split(',').filter(Boolean)) {
        assert.ok(allowed.includes(hole), `placeholder {${hole}} in ${key} is not in English`);
      }
    } else {
      assert.equal(holes(text), holes(en[twin]), `placeholders differ for ${key}`);
    }
  }
});

test('features add their own words but can never replace core words', () => {
  const clashes = addStrings('en', { 'app.name': 'Hacked', 'teststrings.hello': 'Hello {who}' });
  assert.deepEqual(clashes, ['app.name']);
  assert.equal(t('app.name'), 'Refill Camp');
  assert.equal(t('teststrings.hello', { who: 'camp' }), 'Hello camp');
  delete STRINGS.en['teststrings.hello'];
});

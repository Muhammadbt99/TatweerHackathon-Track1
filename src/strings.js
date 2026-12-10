// The words engine: t('key') gives the text in the chosen language.
//
// Where the words live:
//   src/lang/en.js                     core English (every screen)
//   src/lang/ar.js                     core Arabic (a draft for review)
//   src/features/<name>/strings.*.js   each feature's own words, added
//                                      with addStrings() when the app starts
//
// If a key is missing in Arabic, t() shows the English text. If it is
// missing everywhere, t() shows the key itself, so a typo is easy to spot.
//
// This file never touches the page (no `document`), so the tests can use it.

import en from './lang/en.js';
import ar from './lang/ar.js';

// Facts about each language that are NOT words: writing direction, and the
// locale used for numbers and dates. They live here, not in the word lists,
// so Arabic is right-to-left even while its word list is still empty.
// (ar-AE with "nu-latn" writes 0-9 digits, like most UAE apps. 'ar-AE'
// alone would write Arabic-Indic digits.) Arabic also has its own question
// mark, a mirror image of the English one.
export const LANGUAGES = {
  en: { lang: 'en', dir: 'ltr', locale: 'en-GB', name: 'English', questionMark: '?' },
  ar: { lang: 'ar', dir: 'rtl', locale: 'ar-AE-u-nu-latn', name: 'العربية', questionMark: '؟' },
};

// The merged word lists: core words first, then each feature's words.
export const STRINGS = {
  en: { ...en },
  ar: { ...ar },
};

// A language is offered in the switch only once its CORE words exist, so
// the switch stays hidden until someone fills in src/lang/ar.js.
const coreReady = new Set(Object.entries({ en, ar })
  .filter(([, table]) => Object.keys(table).length > 0)
  .map(([code]) => code));

let language = 'en';

// Pick the language. Unknown codes are ignored (English stays).
export function setLanguage(lang) {
  if (LANGUAGES[lang]) language = lang;
  return language;
}

export function getLanguage() {
  return language;
}

// { lang, dir, locale, name } for the chosen language.
export function languageInfo(lang = language) {
  return LANGUAGES[lang] ?? LANGUAGES.en;
}

// Languages to show in the language switch (English is always ready).
export function availableLanguages() {
  return Object.keys(LANGUAGES).filter((code) => coreReady.has(code));
}

// Adds a feature's words. Keys that already exist are NOT replaced (so a
// feature can never change core words by accident); they are returned so
// the app and the tests can complain about them.
export function addStrings(lang, table) {
  if (!STRINGS[lang] || !table) return [];
  const clashes = [];
  for (const [key, text] of Object.entries(table)) {
    if (key in STRINGS[lang]) clashes.push(key);
    else STRINGS[lang][key] = text;
  }
  return clashes;
}

// t('plan.perDayHint', { n: 3 }) -> "+3 L per person per day"
export function t(key, vars = {}) {
  const text = STRINGS[language][key] ?? STRINGS.en[key];
  if (text === undefined) return key;
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

// Words that change with the number, like "1 day" and "2 days".
// plural('results.days', 2, { n: 2 }) looks for 'results.days.other'.
// English needs only ".one" and ".other". Arabic has more forms (".two",
// ".few", ".many"...); Intl.PluralRules picks the right one, and a missing
// form falls back to ".other".
export function plural(keyBase, count, vars = {}) {
  const form = new Intl.PluralRules(languageInfo().locale).select(count);
  const key = `${keyBase}.${form}`;
  const known = key in STRINGS[language] || key in STRINGS.en;
  return t(known ? key : `${keyBase}.other`, { n: formatNumber(count, 0), ...vars });
}

// The locale used to write numbers and dates (en-GB writes "8 Dec 2026").
function locale() {
  return languageInfo().locale;
}

// Numbers for people to read: at most `maxDecimals` decimals, no NaN.
export function formatNumber(value, maxDecimals = 1) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return t('common.notEntered');
  return new Intl.NumberFormat(locale(), { maximumFractionDigits: maxDecimals }).format(value);
}

// Money always shows 2 decimals, like a price tag: 0.99, 11.55.
export function formatMoney(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return t('common.notEntered');
  return new Intl.NumberFormat(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

// A date like "2026-12-08" shown as "8 Dec 2026".
export function formatDate(isoDay) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDay));
  if (!match) return t('common.notEntered');
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

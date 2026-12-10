// The Bottle Avalanche's sentences, in a chosen language. Pure (no page),
// so the tests can check English and Arabic side by side.
//
// Like the share card (src/features/share-card/lines.js), these take the
// language as an argument instead of using t(), which follows the app's
// current language. The core words (src/lang/) are included, so the
// sources' short names (const.*.cite) and people/days come from there.

import { languageInfo } from '../../strings.js';
import coreEn from '../../lang/en.js';
import coreAr from '../../lang/ar.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const TABLES = { en: { ...coreEn, ...en }, ar: { ...coreAr, ...ar } };

// Number formats and plural rules are slow to make, and the counter asks
// for words many times a second, so each language keeps its own.
const tools = new Map();
function toolsFor(lang) {
  if (!tools.has(lang)) {
    const { locale } = languageInfo(lang);
    tools.set(lang, {
      plural: new Intl.PluralRules(locale),
      whole: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
      decimal: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    });
  }
  return tools.get(lang);
}

const tableFor = (lang) => TABLES[lang] ?? TABLES.en;

export function say(lang, key, vars = {}) {
  const text = tableFor(lang)[key] ?? TABLES.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

// Numbers with 0-9 digits in both languages: 3780 -> "3,780", 4.5 -> "4.5".
export function num(lang, value, decimals = 0) {
  const { whole, decimal } = toolsFor(TABLES[lang] ? lang : 'en');
  return (decimals > 0 ? decimal : whole).format(value);
}

// Words that change with the number: "1 bottle", "2 bottles". Arabic has
// up to six forms; a missing form falls back to ".other".
export function sayCount(lang, keyBase, count) {
  const code = TABLES[lang] ? lang : 'en';
  const form = toolsFor(code).plural.select(count);
  const key = `${keyBase}.${form}` in tableFor(code) ? `${keyBase}.${form}` : `${keyBase}.other`;
  return say(code, key, { n: num(code, count) });
}

// "60 bottles": the counter while the bottles fall.
export const counterText = (lang, bottles) => sayCount(lang, 'avalanche.bottles', bottles);

// "= 2 big jugs": when the jugs have landed.
export const equalsText = (lang, jugs) => say(lang, 'avalanche.equals', { jugs: sayCount(lang, 'avalanche.bigJugs', jugs) });

// "60 small bottles → 2 jugs, used again and again."
export function finalSentence(lang, { bottles, jugs }) {
  return say(lang, 'avalanche.final', {
    bottles: sayCount(lang, 'avalanche.smallBottles', bottles),
    jugs: sayCount(lang, 'avalanche.jugs', jugs),
  });
}

// "Each bottle in the picture stands for 10 bottles." (only when it does)
export function scaleNotes(lang, { bottleScale, jugScale }) {
  return [
    bottleScale > 1 && say(lang, 'avalanche.bottleScale', { n: num(lang, bottleScale) }),
    jugScale > 1 && say(lang, 'avalanche.jugScale', { n: num(lang, jugScale) }),
  ].filter(Boolean);
}

// "How we worked it out": the sum, with the short names of the sources.
export function workingLine(lang, n) {
  return say(lang, 'avalanche.working', {
    people: sayCount(lang, 'result.people', n.people),
    days: sayCount(lang, 'result.days', n.days),
    perDay: num(lang, n.perDay, 1),
    cite: say(lang, `const.${n.drinkingKey}.cite`),
    litres: num(lang, n.litres, 1),
    bottles: sayCount(lang, 'avalanche.smallBottles', n.bottles),
    ml: num(lang, Math.round(n.bottleLitres * 1000)),
    bottleCite: say(lang, 'const.smallBottleLitres.cite'),
    jugs: sayCount(lang, 'avalanche.bigJugs', n.jugs),
    jugLitres: num(lang, n.jugLitres, 1),
    jugCite: say(lang, 'const.jugLitres.cite'),
  });
}

const isCount = (n) => Number.isInteger(n) && n >= 0 && n <= 1e6;

// The team's real results (real-results.js): "At our gathering: 120 bottles
// → 8 bottles". Gives null when there are none, or when a number is wrong,
// so a typo can never put "undefined" on the screen.
export function realResultsLine(lang, real) {
  if (!real || typeof real !== 'object') return null;
  if (!isCount(real.bottlesBefore) || !isCount(real.bottlesAfter)) return null;
  const given = typeof real.label === 'string' ? real.label : real.label?.[lang] ?? real.label?.en;
  const label = typeof given === 'string' && given.trim() ? given.trim() : say(lang, 'avalanche.realLabel');
  const change = say(lang, 'avalanche.realChange', {
    before: counterText(lang, real.bottlesBefore),
    after: counterText(lang, real.bottlesAfter),
  });
  return { label, change, text: `${label}: ${change}` };
}

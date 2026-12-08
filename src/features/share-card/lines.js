// The WORDS on the share picture, worked out from the trip results.
// Pure: no page, no canvas, no saved data, so the tests can check every
// case. draw.js turns these lines into the picture.
//
// Honesty rules (the tests check each one):
// - "Goal reached" only when the claim really held (claimHeld === true).
// - Fewer bottles but under the goal: celebrate the bottles kept out of
//   the desert, and say the next goal. Never say the claim held.
// - More bottles than last time: say so, kindly.
// - No last trip to compare with: show this trip's numbers only.
// - No "%" at all when the change can't be worked out (changePct is null).
// - No names. The trip code only when the family ticks "Show our trip code".

import { CONSTANTS } from '../../constants.js';
import { languageInfo } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

// The short link printed at the bottom of the picture. Empty = no link line.
// Put the app's public address here once it has one (for example the
// GitHub Pages address), and every new picture will show it.
export const SHARE_URL = '';

const TABLES = { en, ar };

// --- words in a chosen language --------------------------------------------
// We do NOT use t() from src/strings.js here: t() uses the app's current
// language, and this function must give the words for the `lang` it is
// given (so the tests can check English and Arabic side by side).

function say(lang, key, vars = {}) {
  const text = TABLES[lang]?.[key] ?? en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole));
}

// Words that change with the number: "1 bottle", "2 bottles". Arabic has
// up to six forms (zero, one, two, few, many, other); Intl.PluralRules
// picks the right one. A missing form falls back to ".other".
function sayCount(lang, keyBase, count, vars = {}) {
  const table = TABLES[lang] ?? en;
  const form = new Intl.PluralRules(languageInfo(lang).locale).select(count);
  if (`${keyBase}.${form}` in table) return say(lang, `${keyBase}.${form}`, vars);
  if (`${keyBase}.other` in table) return say(lang, `${keyBase}.other`, vars);
  const enForm = new Intl.PluralRules('en-GB').select(count);
  return say('en', `${keyBase}.${enForm}` in en ? `${keyBase}.${enForm}` : `${keyBase}.other`, vars);
}

// Numbers with 0-9 digits in both languages (the Arabic locale says nu-latn).
// Math.abs() also turns -0 into 0, so the card can never say "-0".
function num(lang, value, maxDecimals = 0) {
  return new Intl.NumberFormat(languageInfo(lang).locale, { maximumFractionDigits: maxDecimals }).format(Math.abs(value));
}

const isCount = (x) => Number.isInteger(x) && x >= 0;
const isPositive = (x) => Number.isInteger(x) && x > 0;

// --- which story the picture tells -----------------------------------------
// 'held'        the claim held: at least 50% fewer per person per day
// 'fewer'       fewer bottles, but less than 50% fewer
// 'same'        the same per person per day (the change rounds to 0%)
// 'more'        more bottles per person per day than last time
// 'zero-before' the last trip had 0 bottles, so there is no % to work out
// 'this-trip'   no last trip to compare with: this trip's numbers only
// 'none'        no bottle count at all: no picture is offered
export function cardKind(results) {
  const r = results ?? {};
  if (!isCount(r.bottlesCounted)) return 'none';
  if (r.claimHeld === true) return 'held';
  if (r.claimHeld === false && typeof r.changePct === 'number') {
    if (r.changePct < 0) return 'fewer';
    if (r.changePct > 0) return 'more';
    return 'same'; // 0 or -0
  }
  if (r.beforePerPersonDay === 0) return 'zero-before';
  return 'this-trip';
}

// The lines for one picture, top to bottom. Each line is { role, text };
// the role tells draw.js which size and colour to use:
//   brand, eyebrow, big (the huge number), bigWords, detail, badge,
//   size, code, link, footer, watermark
//
// options:
//   code      the trip code (shown only if showCode is true)
//   showCode  true when the family ticked "Show our trip code"
//   shareUrl  the link line (SHARE_URL by default; hidden when empty)
//   demo      true in example mode: adds a big EXAMPLE watermark
export function cardLines(results, lang = 'en', { code = null, showCode = false, shareUrl = SHARE_URL, demo = false } = {}) {
  const r = results ?? {};
  const kind = cardKind(r);
  if (kind === 'none') return [];

  const goal = Math.round(CONSTANTS.claimTarget.value * 100);
  const lines = [];
  const add = (role, text) => lines.push({ role, text });
  const counted = r.bottlesCounted;
  const avoided = Number.isInteger(r.bottlesAvoided) ? r.bottlesAvoided : 0;
  const change = typeof r.changePct === 'number' ? Math.abs(r.changePct) : null;

  add('brand', say(lang, 'share-card.brand'));
  add('eyebrow', say(lang, 'share-card.eyebrow'));

  // This trip's bottles as the big number (used by several stories).
  const bottlesBig = () => {
    add('big', num(lang, counted));
    add('bigWords', sayCount(lang, 'share-card.bottlesWords', counted));
  };

  if (kind === 'held') {
    add('big', say(lang, 'share-card.pct', { n: num(lang, change) }));
    add('bigWords', say(lang, 'share-card.fewerWords'));
    add('detail', say(lang, 'share-card.vsLast'));
    // "0 bottles kept out" would sound like nothing happened, so it is left out.
    if (avoided >= 1) add('detail', sayCount(lang, 'share-card.kept', avoided, { n: num(lang, avoided) }));
    add('badge', say(lang, 'share-card.goalReached', { pct: goal }));
  } else if (kind === 'fewer') {
    if (avoided >= 1) {
      add('big', num(lang, avoided));
      add('bigWords', sayCount(lang, 'share-card.keptWords', avoided));
      add('detail', say(lang, 'share-card.fewerDetail', { n: num(lang, change) }));
    } else {
      add('big', say(lang, 'share-card.pct', { n: num(lang, change) }));
      add('bigWords', say(lang, 'share-card.fewerWords'));
      add('detail', say(lang, 'share-card.vsLast'));
    }
    add('detail', say(lang, 'share-card.nextGoal', { pct: goal }));
  } else if (kind === 'same') {
    bottlesBig();
    add('detail', say(lang, 'share-card.same'));
    add('detail', say(lang, 'share-card.nextGoal', { pct: goal }));
  } else if (kind === 'more') {
    bottlesBig();
    add('detail', say(lang, 'share-card.more', { n: num(lang, change) }));
    add('detail', say(lang, 'share-card.moreKind'));
  } else if (kind === 'zero-before') {
    bottlesBig();
    add('detail', say(lang, counted === 0 ? 'share-card.zeroAgain' : 'share-card.zeroBeforeMore'));
  } else {
    // 'this-trip': no comparison, so no % and no "kept out" number.
    bottlesBig();
    if (counted > 0 && typeof r.nowPerPersonDay === 'number' && Number.isFinite(r.nowPerPersonDay)) {
      add('detail', say(lang, 'share-card.perPersonDay', { n: num(lang, r.nowPerPersonDay, 2) }));
    }
    add('detail', say(lang, 'share-card.thisTrip'));
  }

  if (isPositive(r.nowPeople) && isPositive(r.nowDays)) {
    add('size', say(lang, 'share-card.size', {
      people: sayCount(lang, 'share-card.people', r.nowPeople, { n: num(lang, r.nowPeople) }),
      days: sayCount(lang, 'share-card.days', r.nowDays, { n: num(lang, r.nowDays) }),
    }));
  }
  // Only the code: never a name, phone or place. Trimmed and kept short.
  const cleanCode = typeof code === 'string' ? code.trim().slice(0, 16) : '';
  if (showCode === true && cleanCode) add('code', say(lang, 'share-card.code', { code: cleanCode }));
  const link = typeof shareUrl === 'string' ? shareUrl.trim().replace(/^https?:\/\//, '') : '';
  if (link) add('link', link);
  add('footer', say(lang, 'share-card.footer'));
  if (demo === true) add('watermark', say(lang, 'share-card.watermark'));
  return lines;
}

// One sentence with everything the picture says, for the preview's alt
// text (so people who use a screen reader hear the picture too).
export function cardAltText(lines) {
  return lines
    .map((line) => line.text.trim())
    .filter(Boolean)
    .map((text) => (/[.!?؟]$/.test(text) ? text : `${text}.`))
    .join(' ');
}

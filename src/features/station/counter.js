// The refill station counter: the rules, with no page in them (so the tests
// can check them). The screen is in index.js.
//
// What is saved (key "station"): { jugs, cups, since }
//   jugs   big jugs emptied at the station
//   cups   cups and bottles refilled (a plain tally, no litres)
//   since  the day the counter started, like "2026-12-26"
// Nothing about people is saved.

import { CONSTANTS } from '../../constants.js';

export const SAVED_KEY = 'station';

const isCount = (n) => Number.isSafeInteger(n) && n >= 0;
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const oneDecimal = (n) => Math.round(n * 10) / 10;

export function emptyCounter(since) {
  return { jugs: 0, cups: 0, since };
}

// Whatever was saved, made safe. Broken or missing data gives a fresh counter.
export function normalize(raw, today) {
  if (!raw || typeof raw !== 'object') return emptyCounter(today);
  return {
    jugs: isCount(raw.jugs) ? raw.jugs : 0,
    cups: isCount(raw.cups) ? raw.cups : 0,
    since: isDay(raw.since) ? raw.since : today,
  };
}

// One tap: kind is 'jugs' or 'cups', change is +1 or -1. It never goes below 0.
export function tap(counter, kind, change) {
  if (kind !== 'jugs' && kind !== 'cups') return counter;
  return { ...counter, [kind]: Math.max(0, counter[kind] + change) };
}

// The big numbers. Litres are jugs x the size of one jug; the small-bottle
// number is the litres divided by the size of a small bottle, rounded down.
export function numbers(counter) {
  const litres = oneDecimal(counter.jugs * CONSTANTS.jugLitres.value);
  // A tiny allowance, so 94.5 / 0.5 is never 188.99999 by float luck.
  const smallBottles = Math.floor(litres / CONSTANTS.smallBottleLitres.value + 1e-9);
  return { jugs: counter.jugs, cups: counter.cups, litres, smallBottles };
}

export function load(keys, today) {
  return normalize(keys.get(SAVED_KEY), today);
}

// Returns true if it worked.
export function save(keys, counter) {
  return keys.set(SAVED_KEY, counter);
}

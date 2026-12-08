// THE DAY LOG: which days of a trip had counting?
//
// The trip only keeps totals (for example "jugFills: 12"), so it cannot say
// WHEN a family counted. This small log, kept in the feature's own storage
// box, remembers it. Every time a challenge box is drawn, it compares the
// trip's counters with the values it saw last time. If any counter changed,
// today's date goes into the list of counting days.
//
// The log never looks at what a counter means or whether it went up or
// down: ANY change is "counting". (See the key rule in badges.js.)
//
// Since app 1.3.0 the trip also keeps its taps per day (trip.counterDays,
// for the "Today: 4" line). The badges still use this log, so trips saved
// by 1.2.0 (which have no counterDays) follow exactly the same rule, and
// the demo trip can leave "Every-day counter" for a judge to earn.
//
// Pure functions: no page and no storage here, so the tests can check them.
//
// What is saved, under "refillcamp.feature.challenge":
//   { version: 1, trips: { 'RC-4F7K': entry, ... } }
// and one entry looks like this:
//   {
//     last: { bottlesOpened: 3, jugFills: 5 },  // counter values seen last time
//     days: ['2026-12-12', '2026-12-13'],        // local dates with counting
//     startedOn: '2026-12-12',                   // first day the trip screen was opened
//     seen: ['planner', 'honest'],               // badges already shown to the family
//   }

import { localDate } from '../../trip.js';

export const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ID_PATTERN = /^[a-z][a-z-]*$/;
const MAX_DAYS = 60; // a trip is at most 14 days, so this is plenty

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isCount = (x) => Number.isInteger(x) && x >= 0;

// The phone's LOCAL date as "2026-12-12" (the same helper the CSV row
// uses). Not the UTC date: at 1 am in the UAE (UTC+4), UTC still says
// yesterday, and the count would land on the wrong day.
export function localDay(date = new Date()) {
  return localDate(date.toISOString());
}

export function emptyEntry() {
  return { last: null, days: [], startedOn: null, seen: [] };
}

// All of a trip's counters as { name: number }. It takes every counter, so a
// counter added later by the core or another feature counts as counting too.
export function counterValues(trip) {
  const counters = isObject(trip?.counters) ? trip.counters : {};
  const values = {};
  for (const [name, value] of Object.entries(counters)) {
    if (isCount(value)) values[name] = value;
  }
  return values;
}

function sameValues(a, b) {
  const names = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const name of names) if (a[name] !== b[name]) return false;
  return true;
}

// Turns whatever was saved (maybe old or broken) into a good entry.
export function cleanEntry(raw) {
  const entry = emptyEntry();
  if (!isObject(raw)) return entry;
  if (isObject(raw.last)) entry.last = counterValues({ counters: raw.last });
  if (Array.isArray(raw.days)) {
    entry.days = [...new Set(raw.days.filter((d) => typeof d === 'string' && DAY_PATTERN.test(d)))].sort().slice(-MAX_DAYS);
  }
  if (typeof raw.startedOn === 'string' && DAY_PATTERN.test(raw.startedOn)) entry.startedOn = raw.startedOn;
  if (Array.isArray(raw.seen)) entry.seen = [...new Set(raw.seen.filter((id) => typeof id === 'string' && ID_PATTERN.test(id)))];
  return entry;
}

// Looks at the trip now and updates the entry. Returns a NEW entry (the old
// one is not changed) and whether anything changed (so we only save then).
//   today    the local date, from localDay()
//   started  true on the "On the trip" screen: the trip has begun
export function noteCounters(rawEntry, trip, today, { started = false } = {}) {
  const entry = cleanEntry(rawEntry);
  const now = counterValues(trip);
  const okDay = typeof today === 'string' && DAY_PATTERN.test(today);
  let changed = false;

  if (entry.last === null) {
    // First look at this trip: remember the counts. We can't know on which
    // day any earlier taps happened, so we don't guess a day.
    entry.last = now;
    changed = true;
  } else if (!sameValues(entry.last, now)) {
    entry.last = now;
    if (okDay && !entry.days.includes(today)) entry.days = [...entry.days, today].sort().slice(-MAX_DAYS);
    changed = true;
  }

  if (started && okDay && entry.startedOn === null) {
    entry.startedOn = today;
    changed = true;
  }
  return { entry, changed };
}

// --- the whole saved box ----------------------------------------------------

export function cleanStore(raw) {
  const store = { version: 1, trips: {} };
  if (!isObject(raw) || !isObject(raw.trips)) return store;
  for (const [code, entry] of Object.entries(raw.trips)) {
    if (typeof code === 'string' && code) store.trips[code] = cleanEntry(entry);
  }
  return store;
}

// A trip is found by its code (like RC-4F7K).
export function entryFor(store, code) {
  return cleanEntry(store?.trips?.[code]);
}

export function withEntry(store, code, entry) {
  return { version: 1, trips: { ...(store?.trips ?? {}), [code]: entry } };
}

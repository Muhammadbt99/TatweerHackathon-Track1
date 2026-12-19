// Checks on "Why did we open one?" (src/features/why/): reasons never
// outnumber small bottles, undo takes them back, the pick reaches the next
// plan, and the then-and-now line is only shown when it is true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import why from '../src/features/why/index.js';
import en from '../src/features/why/strings.en.js';
import { makeDemoState } from '../src/store.js';
import {
  REASONS, MAX_TRIPS, readRecord, withReason, withPick, trimmed, tally, tripWhy, lastTripForPlan, didItWork,
} from '../src/features/why/why.js';

const trip = (code, bottlesOpened, end = null) => ({ code, counters: { bottlesOpened, jugFills: 0 }, end });
const add = (saved, t, ...reasons) => reasons.reduce((s, r) => withReason(s, t, r) ?? s, saved);

test('the feature is registered and valid, and every reason has its words', () => {
  assert.ok(FEATURES.includes(why));
  assert.deepEqual(featureProblems(why), []);
  for (const r of REASONS) for (const k of ['reason', 'now', 'fix']) assert.ok(en[`why.${k}.${r}`], `why.${k}.${r}`);
});

test('there are never more reasons than small bottles', () => {
  const two = trip('RC-AAAA', 2);
  const saved = add(null, two, 'far', 'cold');
  assert.deepEqual(readRecord(saved, two).list, ['far', 'cold']);
  assert.equal(withReason(saved, two, 'far'), null);
  assert.equal(withReason(null, trip('RC-AAAA', 0), 'far'), null);
  assert.equal(withReason(null, two, 'nonsense'), null);
});

test('undo takes the newest reason back, and it stays gone after another tap', () => {
  const t = trip('RC-AAAA', 2);
  let saved = add(null, t, 'far', 'cold');
  t.counters.bottlesOpened = 1;
  saved = trimmed(saved, t);
  t.counters.bottlesOpened = 2;
  assert.deepEqual(readRecord(saved, t).list, ['far']);
});

test('the most common reason is the change for next time, unless they pick another', () => {
  const t = trip('RC-AAAA', 4);
  let saved = add(null, t, 'cold', 'far', 'far');
  assert.deepEqual(tally(readRecord(saved, t).list), [{ reason: 'far', n: 2 }, { reason: 'cold', n: 1 }]);
  assert.equal(tripWhy(saved, t).reason, 'far');
  saved = withPick(saved, t, 'cold');
  assert.deepEqual([tripWhy(saved, t).reason, tripWhy(saved, t).n, tripWhy(saved, t).noted, tripWhy(saved, t).bottles], ['cold', 1, 3, 4]);
  assert.equal(withPick(saved, t, 'child'), null, 'a reason nobody gave cannot be picked');
});

test('broken saved data reads as no reasons', () => {
  for (const bad of [null, 5, 'x', { trips: [] }, { trips: { 'RC-AAAA': { list: 'far' } } }, { trips: { 'RC-AAAA': { list: ['?', null] } } }]) {
    assert.equal(tripWhy(bad, trip('RC-AAAA', 3)), null);
  }
});

test('old trips are dropped, newest kept', () => {
  let saved = null;
  for (let i = 0; i < MAX_TRIPS + 5; i += 1) saved = withReason(saved, trip(`T${i}`, 1), 'far');
  assert.equal(Object.keys(saved.trips).length, MAX_TRIPS);
  assert.ok(saved.trips[`T${MAX_TRIPS + 4}`] && !saved.trips.T0);
});

test('the plan shows the change from the trip before, never from the trip going on', () => {
  const old = trip('RC-OLDA', 2, {});
  const now = trip('RC-NEWA', 1);
  assert.equal(lastTripForPlan({ trip: now, pastTrips: [old] }), old);
  assert.equal(lastTripForPlan({ trip: old, pastTrips: [] }), old);
  assert.equal(lastTripForPlan({ trip: now, pastTrips: [] }), null);
  assert.equal(lastTripForPlan({ trip: null, pastTrips: [] }), null);
});

test('then and now: the same reason on both trips, and silent when nobody said why', () => {
  const old = trip('RC-OLDA', 4, {});
  const now = trip('RC-NEWA', 2, {});
  let saved = add(null, old, 'far', 'far', 'far', 'cold');
  const state = { trip: now, pastTrips: [old] };
  assert.equal(didItWork(saved, state), null, 'small bottles with no reason: we cannot say');
  saved = add(saved, now, 'far', 'child');
  assert.deepEqual(didItWork(saved, state), { reason: 'far', before: 3, now: 1, noReason: 0 });
  now.counters.bottlesOpened = 0;
  now.end = { bottlesInRubbish: 0 };
  assert.deepEqual(didItWork(saved, state), { reason: 'far', before: 3, now: 0, noReason: 0 });
  now.end = null;
  assert.equal(didItWork(saved, state), null, 'not before the trip is finished');
});

test('the example trip has example reasons, and a new example trip starts empty', () => {
  const { trip: demo } = makeDemoState();
  const w = tripWhy(null, demo);
  assert.deepEqual([w.noted, w.bottles, w.reason, w.n], [6, demo.end.bottlesInRubbish, 'far', 3]);
  assert.equal(tripWhy(null, { ...demo, end: null }), null);
});

test('the count made while packing up wins over the taps, so "0 this trip" is never a guess', () => {
  const old = trip('RC-OLDA', 2, { bottlesInRubbish: 2 });
  const saved = add(null, old, 'far', 'far');
  const state = (bottlesOpened, end) => ({ trip: trip('RC-NEWA', bottlesOpened, end), pastTrips: [old] });
  assert.equal(didItWork(saved, state(0, { bottlesInRubbish: 10 })), null, 'no taps, 10 counted at the end');
  assert.equal(didItWork(saved, state(0, { bottlesInRubbish: null })), null, 'not counted at all');
  assert.equal(didItWork(saved, state(0, { bottlesInRubbish: 0 })).now, 0);
  const partly = state(9, { bottlesInRubbish: 9 });
  assert.deepEqual(didItWork(add(saved, partly.trip, 'cold'), partly), { reason: 'far', before: 2, now: 0, noReason: 8 });
  const one = trip('RC-ONEA', 1, { bottlesInRubbish: 10 });
  assert.deepEqual([tripWhy(add(null, one, 'far'), one).noted, tripWhy(add(null, one, 'far'), one).bottles], [1, 10]);
});

test('undo takes back the reason of the bottle that is undone, not only the extra ones', () => {
  const t = trip('RC-AAAA', 2);
  const saved = add(null, t, 'cold'); // the second bottle got a reason, the first did not
  t.counters.bottlesOpened = 1;
  assert.deepEqual(readRecord(trimmed(saved, t, true), t).list, []);
  assert.deepEqual(readRecord(trimmed(saved, t), t).list, ['cold']);
  const both = { trips: { 'RC-AAAA': { list: ['far', 'cold'], pick: null } } };
  assert.deepEqual(readRecord(trimmed(both, t, true), t).list, ['far'], 'only one reason goes');
});

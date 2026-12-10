// The Result screen shows the raw numbers behind the %: "Last trip: 40
// bottles -> This trip: 9 bottles", each with its group size. These checks
// make sure the numbers are the family's own, and never made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTrip, tripResults } from '../src/trip.js';
import { planWater } from '../src/plan.js';
import { compareSides } from '../src/screens/result.js';
import { plural } from '../src/strings.js';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';

function makeTrip({ baseline, end } = {}) {
  const plan = { people: 5, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };
  const trip = createTrip({ code: 'RC-4F7K', plan, planResult: planWater(plan), now: '2026-12-12T08:00:00.000Z' });
  trip.baseline = baseline === undefined ? { people: 4, days: 2, bottles: 40, sureness: 'counted' } : baseline;
  trip.counters = { bottlesOpened: 10, jugFills: 30 };
  trip.end = end === undefined ? { actualPeople: 5, actualDays: 2, bottlesInRubbish: 9 } : end;
  return trip;
}

test('both sides show the family\'s own numbers and group sizes', () => {
  const sides = compareSides(tripResults(makeTrip()));
  assert.deepEqual(sides.before, { bottles: 40, people: 4, days: 2 });
  assert.deepEqual(sides.now, { bottles: 9, people: 5, days: 2 });
  assert.equal(sides.sameSize, false); // so the screen explains "per person per day"
});

test('same people and days: no extra explanation needed', () => {
  const trip = makeTrip({ end: { actualPeople: 4, actualDays: 2, bottlesInRubbish: 9 } });
  assert.equal(compareSides(tripResults(trip)).sameSize, true);
});

test('no last trip, or nothing counted: no comparison at all', () => {
  assert.equal(compareSides(tripResults(makeTrip({ baseline: { people: 4, days: 2, bottles: null } }))), null);
  assert.equal(compareSides(tripResults(makeTrip({ baseline: {} }))), null);
  const trip = makeTrip({ end: { actualPeople: 5, actualDays: 2 } });
  trip.counters = {};
  assert.equal(compareSides(tripResults(trip)), null);
});

test('a last trip with 0 bottles still shows: 0 -> this trip', () => {
  const sides = compareSides(tripResults(makeTrip({ baseline: { people: 4, days: 2, bottles: 0 } })));
  assert.equal(sides.before.bottles, 0);
});

test('"bottle" and "bottles" in English; every Arabic form has a word', () => {
  assert.equal(plural('result.bottleUnit', 1), 'bottle');
  assert.equal(plural('result.bottleUnit', 9), 'bottles');
  for (const key of ['lastTrip', 'thisTrip', 'compareTitle', 'compareFair']) {
    assert.ok(en[`result.${key}`] && ar[`result.${key}`], key);
  }
  for (const form of ['one', 'two', 'few', 'many', 'other']) assert.ok(ar[`result.bottleUnit.${form}`], form);
});

// Checks on the numbers behind the two pictures: the jugs on the Plan
// screen and the bottle pile on the Results screen. The pictures must
// never show something the numbers don't say.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jugScale, jugLevels } from '../src/screens/plan-jugs.js';
import { pileCounts, oldHabitBottles } from '../src/screens/results-pile.js';
import { tripSizeText } from '../src/screens/results.js';
import { planWater } from '../src/plan.js';
import { tripResults } from '../src/trip.js';
import { makeDemoState } from '../src/store.js';

// --- jugs ---------------------------------------------------------------------------

test('up to 40 jugs are drawn one by one; more are grouped', () => {
  assert.equal(jugScale(1), 1);
  assert.equal(jugScale(40), 1);
  assert.equal(jugScale(41), 2);
  assert.equal(jugScale(400), 10);
  // The biggest plan the app allows still fits in 40 pictures.
  const biggest = planWater({ people: 30, days: 14, weather: 'hot', cooking: true, washing: true, extraLitresPerPersonDay: 20 });
  assert.ok(Math.ceil(biggest.jugs / jugScale(biggest.jugs)) <= 40);
});

test('the jugs fill one after another, with the reserve on top', () => {
  const levels = jugLevels({ usedLitres: 37.8, reserveLitres: 3.78, jugLitres: 18.9, pictures: 3 });
  assert.deepEqual(levels.map((l) => l.used), [1, 1, 0]);
  assert.deepEqual(levels.map((l) => Math.round(l.reserve * 100) / 100), [0, 0, 0.2]);
});

test('the jug picture always holds exactly the planned litres', () => {
  for (const people of [1, 2, 4, 7, 12, 30]) {
    for (const days of [1, 2, 3, 7, 14]) {
      for (const weather of ['normal', 'hot']) {
        const r = planWater({ people, days, weather, cooking: true, washing: true, extraLitresPerPersonDay: 0 });
        const scale = jugScale(r.jugs);
        const pictures = Math.ceil(r.jugs / scale);
        const levels = jugLevels({ usedLitres: r.subtotalLitres, reserveLitres: r.reserveLitres, jugLitres: r.jugLitres, pictures, scale });
        const drawn = levels.reduce((sum, l) => sum + (l.used + l.reserve) * r.jugLitres * scale, 0);
        assert.ok(Math.abs(drawn - r.totalLitres) < 0.01, `${people} people, ${days} days: drew ${drawn}, planned ${r.totalLitres}`);
        for (const l of levels) {
          assert.ok(l.used >= 0 && l.reserve >= 0 && l.used + l.reserve <= 1 + 1e-9, 'a jug can never be over-full');
        }
        // No jug picture is completely empty (we never draw a jug nobody needs).
        assert.ok(levels.at(-1).used + levels.at(-1).reserve > 0);
      }
    }
  }
});

// --- bottle pile ------------------------------------------------------------------

test('fewer bottles: the old pile shrinks to the new one', () => {
  assert.deepEqual(pileCounts({ expected: 20, now: 8 }), { scale: 1, kept: 8, avoided: 12, extra: 0, compare: true });
  assert.deepEqual(pileCounts({ expected: 10, now: 0 }), { scale: 1, kept: 0, avoided: 10, extra: 0, compare: true });
});

test('more bottles than before: the extra ones are added, not hidden', () => {
  assert.deepEqual(pileCounts({ expected: 8, now: 12 }), { scale: 1, kept: 8, avoided: 0, extra: 4, compare: true });
});

test('missing numbers: show what we know, or nothing', () => {
  assert.deepEqual(pileCounts({ expected: null, now: 5 }), { scale: 1, kept: 5, avoided: 0, extra: 0, compare: false });
  assert.equal(pileCounts({ expected: null, now: null }), null);
});

test('big piles are grouped, and one real bottle never disappears by rounding', () => {
  const big = pileCounts({ expected: 600, now: 30 });
  assert.equal(big.scale, 10);
  assert.equal(big.kept + big.avoided, 60);
  assert.equal(big.kept, 3);
  assert.equal(pileCounts({ expected: 600, now: 1 }).kept, 1);
});

test('the old-habit pile is last trip\'s rate times THIS trip\'s people and days', () => {
  const state = makeDemoState();
  const r = tripResults(state.trip);
  const b = state.trip.baseline;
  const rate = b.bottles / (b.people * b.days);
  assert.equal(oldHabitBottles(r), Math.round(rate * r.nowPeople * r.nowDays));
  assert.equal(oldHabitBottles({ bottlesAvoided: null, bottlesCounted: 3 }), null);
});

// --- trip size line -----------------------------------------------------------------

test('results say which people and days were used, with the plan if different', () => {
  const trip = { plan: { people: 4, days: 2 } };
  assert.equal(tripSizeText(trip, { nowPeople: 4, nowDays: 1 }), 'This trip: 4 people, 1 day (planned 2)');
  assert.equal(tripSizeText(trip, { nowPeople: 4, nowDays: 2 }), 'This trip: 4 people, 2 days');
  assert.equal(tripSizeText(trip, { nowPeople: 1, nowDays: 2 }), 'This trip: 1 person (planned 4), 2 days');
  assert.equal(tripSizeText(trip, { nowPeople: null, nowDays: 2 }), null);
});

// Checks on the numbers behind the scene: the jugs and the family on the
// Plan tab, and the bottles on the Result tab. The pictures must never show
// something the numbers don't say.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jugScale, jugLevels, jugSpots, bottleCounts, bottleSpots } from '../src/scene/camp.js';
import { familySpots } from '../src/scene/people.js';
import { oldHabitBottles, headline, resultFacts, tripSizeText } from '../src/screens/result.js';
import { planWater } from '../src/plan.js';
import { tripResults } from '../src/trip.js';
import { makeDemoState } from '../src/store.js';

// The part of the 2000-wide scene that a narrow phone (360 x 800) shows.
const PHONE = { left: 685, right: 1315 };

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

test('the jug picture always holds exactly the planned litres', () => {
  for (const people of [1, 2, 4, 7, 12, 30]) {
    for (const days of [1, 2, 3, 7, 14]) {
      for (const weather of ['normal', 'hot']) {
        const r = planWater({ people, days, weather, cooking: true, washing: true, extraLitresPerPersonDay: 0 });
        const levels = jugLevels(r);
        const drawn = levels.reduce((sum, level) => sum + level * r.jugLitres * jugScale(r.jugs), 0);
        assert.ok(Math.abs(drawn - r.totalLitres) < 0.01, `${people} people, ${days} days: drew ${drawn}, planned ${r.totalLitres}`);
        for (const level of levels) assert.ok(level >= 0 && level <= 1, 'a jug can never be over-full');
        assert.ok(levels.at(-1) > 0, 'no empty jug is ever drawn');
      }
    }
  }
});

test('every jug and every person fits on a phone screen', () => {
  for (let n = 1; n <= 40; n += 1) {
    const spots = jugSpots(n);
    assert.equal(spots.length, n);
    for (const s of spots) assert.ok(s.x >= PHONE.left && s.x + s.width <= PHONE.right, `${n} jugs: one is at ${s.x}`);
  }
  for (let n = 1; n <= 30; n += 1) {
    const spots = familySpots(n);
    assert.equal(spots.length, n);
    for (const s of spots) assert.ok(s.x >= PHONE.left && s.x <= PHONE.right, `${n} people: one is at ${s.x}`);
  }
});

// --- bottles on the sand ------------------------------------------------------------------

test('fewer bottles: the avoided ones are shown as outlines', () => {
  assert.deepEqual(bottleCounts({ expected: 20, now: 8 }), { scale: 1, kept: 8, avoided: 12 });
  assert.deepEqual(bottleCounts({ expected: 10, now: 0 }), { scale: 1, kept: 0, avoided: 10 });
});

test('more bottles than before: all of them lie on the sand', () => {
  assert.deepEqual(bottleCounts({ expected: 8, now: 12 }), { scale: 1, kept: 12, avoided: 0 });
});

test('unknown numbers never make up a comparison', () => {
  assert.deepEqual(bottleCounts({ expected: null, now: 5 }), { scale: 1, kept: 5, avoided: 0 });
  assert.deepEqual(bottleCounts({ expected: null, now: null }), { scale: 1, kept: 0, avoided: 0 });
  assert.deepEqual(bottleCounts({ expected: NaN, now: 3 }), { scale: 1, kept: 3, avoided: 0 });
});

test('huge numbers are grouped, and a real bottle never rounds away', () => {
  const big = bottleCounts({ expected: 5000, now: 1 });
  assert.ok(big.kept + big.avoided <= 60);
  assert.equal(big.kept, 1);
});

test('every bottle has its own place on a phone screen', () => {
  for (let n = 0; n <= 60; n += 1) {
    const spots = bottleSpots(n);
    assert.equal(spots.length, n);
    for (const s of spots) assert.ok(s.x >= PHONE.left - 15 && s.x <= PHONE.right + 15, `${n} bottles: one is at ${s.x}`);
  }
});

// --- the words of the result ------------------------------------------------------------

test('the example trip: 77% fewer, 28 bottles kept out, 8 still thrown away', () => {
  const { trip } = makeDemoState();
  const r = tripResults(trip);
  assert.equal(oldHabitBottles(r), 36);
  assert.equal(headline(r).number, `${Math.abs(r.changePct)}%`);
  assert.match(headline(r).words, /fewer/);
  assert.deepEqual(resultFacts(r).map((f) => f.number), ['28', 'AED 19']);
  assert.equal(tripSizeText(r, trip.plan), '4 people, 2 days');
});

test('more bottles than last time is said plainly, and no money is "saved"', () => {
  const { trip } = makeDemoState();
  const r = tripResults({ ...trip, end: { ...trip.end, bottlesInRubbish: 45 } });
  assert.equal(headline(r).number, '25%');
  assert.match(headline(r).words, /more/);
  assert.equal(resultFacts(r).length, 1);
  assert.match(resultFacts(r)[0].words, /more bottles/);
});

test('without a last trip there is a count but never a percentage', () => {
  const { trip } = makeDemoState();
  for (const baseline of [null, { people: null, days: null, bottles: null, sureness: 'forgot', campRegion: null, otherDrinks: null }]) {
    const r = tripResults({ ...trip, baseline });
    assert.equal(headline(r).number, '8');
    assert.doesNotMatch(headline(r).words, /%|fewer|more/);
    assert.deepEqual(resultFacts(r), []);
  }
});

test('nothing counted: no headline at all', () => {
  const { trip } = makeDemoState();
  const r = tripResults({ ...trip, counters: { bottlesOpened: null, jugFills: null }, end: { ...trip.end, bottlesInRubbish: null } });
  assert.equal(headline(r), null);
});

test('a trip that went differently says what was planned', () => {
  const { trip } = makeDemoState();
  const r = tripResults({ ...trip, end: { ...trip.end, actualPeople: 5 } });
  assert.equal(tripSizeText(r, trip.plan), '5 people (planned 4), 2 days');
});

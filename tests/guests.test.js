// Checks on guest night: the guests' water is in the plan, a plan without
// guests is exactly as before, the packing list adds their cups, and the
// number of guests who came is saved safely.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSTANTS, LIMITS } from '../src/constants.js';
import { planWater } from '../src/plan.js';
import { packList } from '../src/features/pack/list.js';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import guests from '../src/features/guests/index.js';
import { guestsCame, withGuests } from '../src/features/guests/guests.js';

const base = { people: 4, days: 2, weather: 'normal' };

test('registered and valid', () => {
  assert.ok(FEATURES.includes(guests));
  assert.deepEqual(featureProblems(guests), []);
});

test('each guest adds their water once, plus the spill reserve, and the jugs still hold it all', () => {
  const none = planWater(base);
  assert.deepEqual(planWater({ ...base, guests: 0 }), none);
  for (const n of [1, 6, 25, LIMITS.guests.max]) {
    const r = planWater({ ...base, guests: n });
    const each = CONSTANTS.guestWater.value;
    assert.ok(Math.abs(r.guestLitres - n * each) < 1e-9);
    assert.ok(Math.abs(r.totalLitres - none.totalLitres - n * each * 1.1) < 0.01, String(n));
    assert.ok(r.jugs * r.jugLitres >= r.totalLitres);
    assert.ok((r.jugs - 1) * r.jugLitres < r.totalLitres);
  }
  assert.equal(none.totalLitres, 70.4);
});

test('the money comparison stays about the family, so guests never make the saving look bigger', () => {
  const none = planWater(base);
  const some = planWater({ ...base, guests: 20 });
  for (const key of ['smallBottlesEquivalent', 'costSmallBottlesAED', 'costJugRefillsAED', 'savingRefillOnlyAED']) assert.equal(some[key], none[key], key);
});

test('a wrong number of guests is refused', () => {
  for (const bad of [-1, 1.5, LIMITS.guests.max + 1, 'six', NaN]) assert.throws(() => planWater({ ...base, guests: bad }), (e) => e.field === 'guests');
});

test('the packing list adds a cup for each guest, only when guests are planned', () => {
  const list = (n) => packList({ plan: { ...base, guests: n }, planResult: planWater({ ...base, guests: n }) });
  assert.equal(list(6).find((x) => x.id === 'guest-cups').vars.n, 6);
  assert.ok(!list(0).some((x) => x.id === 'guest-cups'));
});

test('guests who came: saved by trip, unknown until somebody says', () => {
  const trip = { code: 'RC-AAAA' };
  assert.equal(guestsCame(null, trip), null);
  const saved = withGuests(null, trip, 6);
  assert.equal(guestsCame(saved, trip), 6);
  assert.equal(guestsCame(withGuests(saved, trip, 0), trip), 0, 'none is an answer');
  assert.equal(guestsCame(saved, { code: 'RC-BBBB' }), null);
  for (const bad of [-1, 2.5, 1000, null]) assert.equal(withGuests(null, trip, bad), null);
  assert.equal(guestsCame({ trips: { 'RC-AAAA': 'six' } }, trip), null);
});

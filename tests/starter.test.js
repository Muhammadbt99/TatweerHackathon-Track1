// Checks on "Start a kit group": the sums use only prices seen in a shop, and
// both messages carry the same numbers as the screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSTANTS } from '../src/constants.js';
import { planWater } from '../src/plan.js';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import starter from '../src/features/starter/index.js';
import en from '../src/features/starter/strings.en.js';
import { FAMILIES, PUMP_AED, starterPlan } from '../src/features/starter/numbers.js';

test('registered, valid, in the menu and open before consent', () => {
  assert.ok(FEATURES.includes(starter));
  assert.deepEqual(featureProblems(starter), []);
  assert.equal(starter.screens[0].open, true);
  assert.equal(starter.menuItems[0].screen, 'starter');
});

test('10 families share 3 kits: 6 jugs and 3 pumps at shop prices', () => {
  const p = starterPlan(10);
  assert.deepEqual([p.kits, p.jugs, p.pumps], [3, 6, 3]);
  assert.equal(p.costAed, 173.04); // 6 x 15.00 + 3 x 27.68
  assert.equal(p.costAed, Math.round((6 * CONSTANTS.priceEmptyJug.value + 3 * PUMP_AED) * 100) / 100);
  assert.equal(p.savedPerTripAed, 36.3);
  assert.equal(p.savedPerTripAed, planWater({ people: 5, days: 2, weather: 'normal' }).savingRefillOnlyAED);
  assert.equal(p.tripsToPayBack, 5); // 4 trips save 145.20, 5 save 181.50
});

test('every size has enough kits, and the trips really pay the jugs and pumps back', () => {
  for (let n = FAMILIES.min; n <= FAMILIES.max; n += 1) {
    const p = starterPlan(n);
    assert.ok(p.kits >= 1 && p.kits * 10 >= n * 3, String(n));
    assert.ok((p.kits - 1) * 10 < n * 3, `${n}: one kit too many`);
    assert.ok(p.tripsToPayBack * p.savedPerTripAed >= p.costAed - 1e-9);
    assert.ok((p.tripsToPayBack - 1) * p.savedPerTripAed < p.costAed);
  }
  for (const bad of [0, 1, 2.5, 61, NaN, '10']) assert.equal(starterPlan(bad), null);
});

test('the messages do not claim a partner or a result', () => {
  for (const kind of ['families', 'shop']) assert.doesNotMatch(en[`starter.message.${kind}`], /partner|proved|tested|approved/i);
  assert.match(en['starter.honest'], /No group has used this yet/);
});

test('the printed kit sheet has words for every part and column, and asks for no names', async () => {
  const { PARTS, CARE, COLUMNS } = await import('../src/features/starter/sheet.js');
  const { default: ar } = await import('../src/features/starter/strings.ar.js');
  for (const words of [en, ar]) {
    for (const key of [...PARTS.map((x) => `part.${x}`), ...CARE.map((x) => `care.${x}`), ...COLUMNS.map((x) => `col.${x}`)]) {
      assert.ok(words[`starter.sheet.${key}`], key);
    }
  }
  assert.match(en['starter.sheet.privacy'], /No names or phone numbers/);
});

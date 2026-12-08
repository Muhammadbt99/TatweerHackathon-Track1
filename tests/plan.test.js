import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planWater } from '../src/plan.js';
import { CONSTANTS } from '../src/constants.js';

const family = { people: 4, days: 2, weather: 'normal' };

test('normal day: 3 L drinking + 3 L cooking + 2 L washing, plus 10% reserve', () => {
  const p = planWater(family);
  assert.equal(p.drinkingPerPersonDay, 3);
  assert.equal(p.cookingPerPersonDay, 3);
  assert.equal(p.washingPerPersonDay, 2);
  assert.equal(p.litresPerPersonDay, 8);
  assert.equal(p.drinkingLitres, 24); // 3 L x 4 people x 2 days
  assert.equal(p.cookingLitres, 24);
  assert.equal(p.washingLitres, 16);
  assert.equal(p.subtotalLitres, 64);
  assert.equal(p.reserveLitres, 6.4);
  assert.equal(p.totalLitres, 70.4);
  assert.equal(p.jugLitres, 18.9);
  assert.equal(p.jugs, 4); // 70.4 / 18.9 = 3.72, rounded up
});

test('hot day uses the WHO 2003 figure of 4.5 L for drinking', () => {
  const p = planWater({ ...family, weather: 'hot' });
  assert.equal(p.drinkingPerPersonDay, CONSTANTS.drinkingHot.value);
  assert.equal(p.drinkingPerPersonDay, 4.5);
  assert.equal(p.drinkingLitres, 36);
  assert.equal(p.totalLitres, 83.6); // (36 + 24 + 16) x 1.1
  assert.equal(p.jugs, 5);
  assert.ok(p.sourcesUsed.includes('drinkingHot'));
  assert.ok(!p.sourcesUsed.includes('drinkingNormal'));
});

test('cooking and washing can be turned off', () => {
  const noCooking = planWater({ ...family, cooking: false });
  assert.equal(noCooking.cookingLitres, 0);
  assert.equal(noCooking.cookingPerPersonDay, 0);
  assert.equal(noCooking.subtotalLitres, 40);
  assert.ok(!noCooking.sourcesUsed.includes('cooking'));

  const noWashing = planWater({ ...family, washing: false });
  assert.equal(noWashing.washingLitres, 0);
  assert.equal(noWashing.subtotalLitres, 48);

  const drinkingOnly = planWater({ ...family, cooking: false, washing: false });
  assert.equal(drinkingOnly.subtotalLitres, 24);
  assert.equal(drinkingOnly.totalLitres, 26.4);
  assert.equal(drinkingOnly.jugs, 2);
});

test('extra litres are added per person per day', () => {
  const p = planWater({ ...family, extraLitresPerPersonDay: 2 });
  assert.equal(p.extraPerPersonDay, 2);
  assert.equal(p.extraLitres, 16);
  assert.equal(p.subtotalLitres, 80);
});

test('the reserve is 10% by default and can be changed or set to 0', () => {
  assert.equal(planWater(family).reserveLitres, 6.4);
  const none = planWater({ ...family, reserve: 0 });
  assert.equal(none.reserveLitres, 0);
  assert.equal(none.totalLitres, none.subtotalLitres);
  const twenty = planWater({ ...family, reserve: 0.2 });
  assert.equal(twenty.reserveLitres, 12.8);
});

test('jugs round up, but an exact multiple of 18.9 L does not get an extra jug', () => {
  // 9 people x 7 days x 3 L = 189 L, + 10% = 207.9 L = exactly 11 jugs.
  // With plain decimals 207.9 / 18.9 = 11.000000000000002, which would give 12.
  const p = planWater({ people: 9, days: 7, weather: 'normal', cooking: false, washing: false });
  assert.equal(p.subtotalLitres, 189);
  assert.equal(p.totalLitres, 207.9);
  assert.equal(p.jugs, 11);

  // Exactly one jug's worth with no reserve, then one litre more.
  const oneJug = planWater({ people: 1, days: 1, weather: 'normal', cooking: false, washing: false, extraLitresPerPersonDay: 0, reserve: 0 });
  assert.equal(oneJug.jugs, 1); // 3 L still needs a whole jug
  const justOver = planWater({ people: 3, days: 7, weather: 'normal', cooking: false, washing: false, reserve: 0 });
  assert.equal(justOver.totalLitres, 63);
  assert.equal(justOver.jugs, 4); // 63 / 18.9 = 3.33 -> 4
});

test('small bottles and money use drinking water only', () => {
  const p = planWater(family);
  assert.equal(p.smallBottlesEquivalent, 48); // 24 L / 0.5 L
  assert.equal(p.drinkingJugRefills, 2); // 24 L / 18.9 L = 1.27 -> 2 refills
  assert.equal(p.costSmallBottlesAED, 47.52); // 48 x 0.99
  assert.equal(p.costJugRefillsAED, 23.1); // 2 x 11.55
  assert.equal(p.costNewJugsAED, 30); // 2 x 15.00
  assert.equal(p.savingRefillOnlyAED, 24.42); // 47.52 - 23.10

  // Cooking, washing and extra water do not change the bottle comparison.
  const more = planWater({ ...family, extraLitresPerPersonDay: 5 });
  const less = planWater({ ...family, cooking: false, washing: false });
  for (const q of [more, less]) {
    assert.equal(q.smallBottlesEquivalent, 48);
    assert.equal(q.costSmallBottlesAED, 47.52);
    assert.equal(q.drinkingJugRefills, 2);
  }

  // Hot day: 36 L -> 72 bottles.
  assert.equal(planWater({ ...family, weather: 'hot' }).smallBottlesEquivalent, 72);
  // Half bottles round up: 1 person, 1 day, hot = 4.5 L = 9 bottles exactly.
  assert.equal(planWater({ people: 1, days: 1, weather: 'hot' }).smallBottlesEquivalent, 9);
});

test('on a tiny trip the saving can be negative, and that is reported honestly', () => {
  const p = planWater({ people: 1, days: 1, weather: 'normal' });
  assert.equal(p.smallBottlesEquivalent, 6);
  assert.equal(p.costSmallBottlesAED, 5.94);
  assert.equal(p.costJugRefillsAED, 11.55);
  assert.equal(p.savingRefillOnlyAED, -5.61);
});

test('bad input throws a clear RangeError naming the field', () => {
  const bad = [
    [{ ...family, people: 0 }, 'people'],
    [{ ...family, people: 31 }, 'people'],
    [{ ...family, people: 2.5 }, 'people'],
    [{ ...family, people: '4' }, 'people'],
    [{ ...family, people: NaN }, 'people'],
    [{ ...family, people: undefined }, 'people'],
    [{ ...family, days: 0 }, 'days'],
    [{ ...family, days: 15 }, 'days'],
    [{ ...family, days: Infinity }, 'days'],
    [{ ...family, weather: 'warm' }, 'weather'],
    [{ ...family, weather: undefined }, 'weather'],
    [{ ...family, cooking: 'yes' }, 'cooking'],
    [{ ...family, washing: 1 }, 'washing'],
    [{ ...family, extraLitresPerPersonDay: -1 }, 'extraLitresPerPersonDay'],
    [{ ...family, extraLitresPerPersonDay: 21 }, 'extraLitresPerPersonDay'],
    [{ ...family, extraLitresPerPersonDay: 1.5 }, 'extraLitresPerPersonDay'],
    [{ ...family, reserve: -0.1 }, 'reserve'],
    [{ ...family, reserve: 0.9 }, 'reserve'],
    [{ ...family, reserve: NaN }, 'reserve'],
  ];
  for (const [input, field] of bad) {
    assert.throws(() => planWater(input), (err) => {
      assert.ok(err instanceof RangeError, `expected RangeError for ${JSON.stringify(input)}`);
      assert.equal(err.field, field);
      assert.match(err.message, new RegExp(field));
      return true;
    });
  }
  assert.throws(() => planWater(), RangeError);
});

test('edges of the allowed ranges are accepted', () => {
  assert.equal(planWater({ people: 1, days: 1, weather: 'normal' }).jugs, 1);
  const big = planWater({ people: 30, days: 14, weather: 'hot', extraLitresPerPersonDay: 20 });
  assert.ok(Number.isInteger(big.jugs) && big.jugs > 0);
  for (const value of Object.values(big)) {
    if (typeof value === 'number') assert.ok(Number.isFinite(value));
  }
});

test('every source used by the plan exists in constants.js with a url and date', () => {
  const p = planWater({ ...family, weather: 'hot' });
  for (const key of p.sourcesUsed) {
    const c = CONSTANTS[key];
    assert.ok(c, `missing constant ${key}`);
    assert.match(c.url, /^https:\/\//);
    assert.match(c.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(c.source.length > 0);
  }
});

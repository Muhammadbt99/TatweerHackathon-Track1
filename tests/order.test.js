// Checks on "Check a water order" (src/features/order/): the maths says
// short / enough / extra at the right place, big school groups use the same
// planWater sums, every answer reads well in English and Arabic (no NaN, no
// undefined), and the screen is registered and open before consent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planWater } from '../src/plan.js';
import { LIMITS } from '../src/constants.js';
import { STRINGS, addStrings, setLanguage } from '../src/strings.js';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import { pickScreen } from '../src/ui/routes.js';
import order from '../src/features/order/index.js';
import en from '../src/features/order/strings.en.js';
import ar from '../src/features/order/strings.ar.js';
import { groupPlan, checkOrder, ORDER_LIMITS, MEDIUM_BOTTLE_LITRES } from '../src/features/order/check.js';
import { answerWords, swapWords, sumRows, ruleWords, sourcesLine, printLines, includedParts } from '../src/features/order/words.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const family = { people: 4, days: 2, weather: 'normal' }; // 70.4 L, 4 big jugs (75.6 L)

// Runs `fn` with the feature's words loaded and the app in one language.
// Only the words it added are taken away again, so other test files that
// load the features themselves are not disturbed.
function inLanguage(code, fn) {
  const added = Object.entries(order.strings).map(([lang, table]) => {
    const missing = Object.fromEntries(Object.entries(table).filter(([key]) => !(key in STRINGS[lang])));
    addStrings(lang, missing);
    return [lang, Object.keys(missing)];
  });
  try {
    setLanguage(code);
    return fn();
  } finally {
    setLanguage('en');
    for (const [lang, keys] of added) for (const key of keys) delete STRINGS[lang][key];
  }
}

// --- big groups: planWater's sums, for up to 200 people ----------------------------

test('up to 30 people, groupPlan IS planWater', () => {
  for (const trip of [family, { people: 1, days: 1, weather: 'hot' }, { people: 30, days: 14, weather: 'hot', cooking: false }]) {
    const plan = groupPlan(trip);
    const real = planWater(trip);
    for (const key of ['totalLitres', 'drinkingLitres', 'cookingLitres', 'washingLitres', 'reserveLitres', 'jugs', 'smallBottlesEquivalent']) {
      assert.equal(plan[key], real[key], `${key} for ${JSON.stringify(trip)}`);
    }
  }
});

test('planWater stops at 30 people, so groups up to 200 are added up in parts', () => {
  assert.equal(LIMITS.people.max, 30);
  assert.throws(() => planWater({ people: 31, days: 1, weather: 'normal' }), RangeError);
  assert.equal(ORDER_LIMITS.group.people.max, 200);
  assert.equal(ORDER_LIMITS.shop.people.max, LIMITS.people.max);
});

test('a big group needs exactly people x days x the per-person water, plus 10%', () => {
  for (const weather of ['normal', 'hot']) {
    for (const people of [31, 45, 60, 99, 150, 199, 200]) {
      for (const days of [1, 3, 14]) {
        const one = planWater({ people: 1, days: 1, weather });
        const plan = groupPlan({ people, days, weather });
        const totalMl = Math.round(one.totalLitres * 1000) * people * days;
        assert.equal(Math.round(plan.totalLitres * 1000), totalMl, `${people} people, ${days} days, ${weather}`);
        assert.equal(plan.jugs, Math.ceil(totalMl / 18900), 'jugs rounded up once, for the whole group');
        assert.equal(plan.smallBottlesEquivalent, Math.ceil((one.drinkingLitres * 1000 * people * days) / 500));
      }
    }
  }
});

test('a school of 200 for 14 hot days: 29,260 L in 1,549 big jugs', () => {
  const plan = groupPlan({ people: 200, days: 14, weather: 'hot' });
  assert.equal(plan.drinkingLitres, 12600); // 4.5 L x 200 x 14
  assert.equal(plan.subtotalLitres, 26600); // (4.5 + 3 + 2) L x 2,800 person-days
  assert.equal(plan.reserveLitres, 2660);
  assert.equal(plan.totalLitres, 29260);
  assert.equal(plan.jugs, 1549); // 29,260 / 18.9 = 1,548.1, rounded up
  assert.equal(plan.smallBottlesEquivalent, 25200);
  assert.equal(groupPlan({ people: 60, days: 2, weather: 'normal' }).totalLitres, 2 * groupPlan({ people: 30, days: 2, weather: 'normal' }).totalLitres);
});

test('group sizes outside 1-200 are refused', () => {
  for (const people of [0, 201, 2.5, -1, NaN, '40', undefined]) {
    assert.throws(() => groupPlan({ people, days: 2, weather: 'normal' }), (err) => err instanceof RangeError && err.field === 'people', String(people));
  }
  assert.throws(() => groupPlan({ people: 40, days: 15, weather: 'normal' }), RangeError);
  assert.throws(() => groupPlan({ people: 40, days: 2, weather: 'warm' }), RangeError);
});

// --- the order check: short, enough, extra ------------------------------------------

test('nothing bought yet: too little, add all the planned jugs', () => {
  const c = checkOrder(family, {});
  assert.equal(c.status, 'short');
  assert.equal(c.neededLitres, 70.4);
  assert.equal(c.boughtLitres, 0);
  assert.equal(c.shortLitres, 70.4);
  assert.equal(c.addJugs, 4);
  assert.equal(c.swapSmallBottles, 0);
});

test('"enough" starts at the planned total and ends at what the planned jugs hold', () => {
  assert.equal(checkOrder(family, { jugs: 3 }).status, 'short'); // 56.7 L
  assert.equal(checkOrder(family, { jugs: 3, smallBottles: 27 }).status, 'short'); // 70.2 L
  assert.equal(checkOrder(family, { jugs: 3, smallBottles: 28 }).status, 'enough'); // 70.7 L
  assert.equal(checkOrder(family, { smallBottles: 140 }).status, 'short'); // 70.0 L
  assert.equal(checkOrder(family, { smallBottles: 141 }).status, 'enough'); // 70.5 L
  // Buying exactly what the Plan screen says is always enough, never too much.
  const planned = checkOrder(family, { jugs: 4 });
  assert.equal(planned.status, 'enough');
  assert.equal(planned.extraLitres, 5.2);
  assert.equal(planned.plannedJugsLitres, 75.6);
  // One small bottle more than the planned jugs: more than needed.
  const over = checkOrder(family, { jugs: 4, smallBottles: 1 });
  assert.equal(over.status, 'extra');
  assert.equal(over.extraLitres, 5.7);
  assert.equal(over.spareSmallBottles, 1);
  // Every family size: the planned jugs are enough, one more jug is extra.
  for (let people = 1; people <= 30; people += 1) {
    for (const weather of ['normal', 'hot']) {
      const trip = { people, days: 3, weather };
      const jugs = planWater(trip).jugs;
      assert.equal(checkOrder(trip, { jugs }).status, 'enough');
      assert.equal(checkOrder(trip, { jugs: jugs - 1 }).status, 'short');
      assert.equal(checkOrder(trip, { jugs: jugs + 1 }).status, 'extra');
    }
  }
});

test('too little: litres short, and big jugs to add (rounded up)', () => {
  const c = checkOrder(family, { jugs: 3 });
  assert.equal(c.shortLitres, 13.7);
  assert.equal(c.addJugs, 1);
  const lots = checkOrder({ people: 30, days: 14, weather: 'hot' }, { jugs: 10 });
  assert.equal(lots.addJugs, lots.plan.jugs - 10);
});

test('rounding: a shortage rounds UP and an extra rounds DOWN (to 0.1 L)', () => {
  // 1 person, 1 hot day, drinking only: 4.5 L + 10% = 4.95 L.
  const trip = { people: 1, days: 1, weather: 'hot', cooking: false, washing: false };
  const short = checkOrder(trip, { smallBottles: 9 }); // 4.5 L: 0.45 L short
  assert.equal(short.neededLitres, 4.95);
  assert.equal(short.shortLitres, 0.5);
  assert.equal(short.addJugs, 1);
  const enough = checkOrder(trip, { smallBottles: 10 }); // 5.0 L: 0.05 L over
  assert.equal(enough.status, 'enough');
  assert.equal(enough.extraLitres, 0);
  assert.equal(enough.spareSmallBottles, 0);
});

test('more than needed: the small bottles that may come home or be thrown away', () => {
  const c = checkOrder(family, { smallBottles: 200 }); // 100 L
  assert.equal(c.status, 'extra');
  assert.equal(c.extraLitres, 29.6);
  assert.equal(c.spareSmallBottles, 59); // 29.6 L / 0.5 L, whole bottles only
  assert.equal(checkOrder(family, { jugs: 4 }).spareSmallBottles, 0);
  const jugsOnly = checkOrder(family, { jugs: 6 });
  assert.equal(jugsOnly.status, 'extra');
  assert.equal(jugsOnly.spareSmallBottles, 0); // no small bottles to leave out
  const fewSmall = checkOrder(family, { jugs: 6, smallBottles: 3 });
  assert.equal(fewSmall.spareSmallBottles, 3, 'never more than were bought');
});

test('big jugs instead of small bottles counts drinking water only, like the Plan screen', () => {
  const c = checkOrder(family, { smallBottles: 200 });
  assert.equal(c.plan.smallBottlesEquivalent, 48); // 24 L of drinking water
  assert.equal(c.swapSmallBottles, 48);
  assert.equal(c.swapJugs, 2);
  assert.equal(checkOrder(family, { smallBottles: 10 }).swapSmallBottles, 10);
  assert.equal(checkOrder(family, { jugs: 4 }).swapSmallBottles, 0);
});

test('1.5 L bottles count too', () => {
  assert.equal(MEDIUM_BOTTLE_LITRES, 1.5);
  const c = checkOrder(family, { jugs: 3, mediumBottles: 10 }); // 56.7 + 15 = 71.7 L
  assert.equal(c.boughtLitres, 71.7);
  assert.equal(c.status, 'enough');
});

test('hot days and unticked cooking or washing change the total, as on the Plan screen', () => {
  assert.equal(checkOrder({ ...family, weather: 'hot' }, {}).neededLitres, planWater({ ...family, weather: 'hot' }).totalLitres);
  assert.equal(checkOrder({ ...family, weather: 'hot' }, {}).neededLitres, 83.6);
  const plain = checkOrder({ ...family, cooking: false, washing: false }, { jugs: 2 });
  assert.equal(plain.neededLitres, 26.4);
  assert.equal(plain.status, 'enough');
});

test('huge orders and the biggest group still give plain numbers', () => {
  const c = checkOrder({ mode: 'group', people: 200, days: 14, weather: 'hot' }, { jugs: 9999, smallBottles: 99999, mediumBottles: 99999 });
  assert.equal(c.status, 'extra');
  for (const [key, value] of Object.entries(c)) {
    if (typeof value === 'number') assert.ok(Number.isFinite(value), key);
  }
  assert.equal(c.boughtLitres, 9999 * 18.9 + 99999 * 0.5 + 99999 * 1.5);
});

test('shop mode keeps the app\'s 30-person limit; group mode goes to 200', () => {
  assert.throws(() => checkOrder({ ...family, people: 31 }, {}), (err) => err.field === 'people');
  assert.throws(() => checkOrder({ ...family, mode: 'shop', people: 31 }, {}), (err) => err.field === 'people');
  assert.equal(checkOrder({ ...family, mode: 'group', people: 200 }, {}).status, 'short');
  assert.throws(() => checkOrder({ ...family, mode: 'group', people: 201 }, {}), (err) => err.field === 'people');
  assert.throws(() => checkOrder({ ...family, mode: 'class' }, {}), (err) => err.field === 'mode');
});

test('wrong counts are refused, never turned into a wrong answer', () => {
  for (const [field, value] of [['jugs', -1], ['jugs', 1.5], ['jugs', 10000], ['smallBottles', NaN], ['mediumBottles', '3'], ['smallBottles', 100000]]) {
    assert.throws(() => checkOrder(family, { [field]: value }), (err) => err instanceof RangeError && err.field === field, `${field} ${String(value)}`);
  }
});

// --- the words, in English and Arabic --------------------------------------------------

const CASES = [
  [family, {}],
  [family, { jugs: 3 }],
  [family, { jugs: 4 }],
  [family, { jugs: 4, smallBottles: 1 }],
  [family, { smallBottles: 200 }],
  [family, { jugs: 6 }],
  [family, { jugs: 3, mediumBottles: 10 }],
  [{ ...family, weather: 'hot', cooking: false }, { smallBottles: 2 }],
  [{ people: 1, days: 1, weather: 'hot', cooking: false, washing: false }, { smallBottles: 9 }],
  [{ mode: 'group', people: 120, days: 3, weather: 'hot' }, { jugs: 100 }],
  [{ mode: 'group', people: 200, days: 14, weather: 'hot' }, { jugs: 9999, smallBottles: 99999, mediumBottles: 99999 }],
  [{ mode: 'group', people: 200, days: 14, weather: 'normal', washing: false }, { jugs: 2 }],
];

// Every line the screen and the printed plan can show for one case.
function allWords(trip, bought) {
  const c = checkOrder(trip, bought);
  const a = answerWords(c);
  const s = swapWords(c);
  const p = printLines(trip, c);
  return [
    a.headline, ...a.lines, a.compare, a.includes, s?.text, s?.hint,
    ...sumRows(trip, c).flatMap((row) => [row.words, row.text]),
    ...ruleWords(c), sourcesLine(trip),
    p.title, p.trip, p.jugs, p.litres, p.order, p.answer, p.minimum, p.sources, p.madeWith,
  ].filter((line) => line !== null && line !== undefined && line !== false);
}

test('no answer ever says NaN, undefined, a {placeholder} or a missing key', () => {
  for (const lang of ['en', 'ar']) {
    inLanguage(lang, () => {
      for (const [trip, bought] of CASES) {
        for (const line of allWords(trip, bought)) {
          assert.equal(typeof line, 'string');
          assert.doesNotMatch(line, /NaN|undefined|null|Infinity|\{\w+\}|\border\.\w|\bplan\.\w|\bconst\./, `${lang}: ${line}`);
          assert.ok(line.trim().length > 0);
        }
      }
    });
  }
});

test('the English answers', () => {
  inLanguage('en', () => {
    const short = answerWords(checkOrder(family, { jugs: 3 }));
    assert.equal(short.headline, 'Too little');
    assert.deepEqual(short.lines, ['About 13.7 L short.', 'Add 1 big jug.']);
    assert.equal(short.compare, 'Buying 56.7 L. The trip needs at least 70.4 L.');
    assert.deepEqual(answerWords(checkOrder(family, {})).lines, ['About 70.4 L short.', 'Add 4 big jugs.']);

    const enough = answerWords(checkOrder(family, { jugs: 4 }));
    assert.equal(enough.headline, 'Enough water');
    assert.deepEqual(enough.lines, ['About 5.2 L spare. That is fine: the plan rounds up to whole jugs.']);
    // Only small bottles, enough, but some are not needed: never blame jug rounding.
    const bottlesOnly = checkOrder(family, { smallBottles: 151 }); // 75.5 L
    assert.equal(bottlesOnly.status, 'enough');
    assert.equal(bottlesOnly.spareSmallBottles, 10);
    assert.deepEqual(answerWords(bottlesOnly).lines, ['About 5.1 L spare.', 'That\'s 10 small bottles that may come home or be thrown away.']);
    assert.equal(enough.includes, 'The trip total includes drinking and food, cooking, washing and wudu and 10% for spills.');

    const extra = answerWords(checkOrder(family, { smallBottles: 200 }));
    assert.equal(extra.headline, 'More than needed');
    assert.deepEqual(extra.lines, ['About 29.6 L extra.', 'That\'s 59 small bottles that may come home or be thrown away.']);
    assert.equal(answerWords(checkOrder(family, { jugs: 4, smallBottles: 1 })).lines[1], 'That\'s 1 small bottle that may come home or be thrown away.');
    assert.equal(answerWords(checkOrder(family, { jugs: 6 })).lines[1], 'Water that is not opened can be kept for the next trip.');

    assert.equal(swapWords(checkOrder(family, { smallBottles: 200 })).text, 'Same water in big jugs instead of small bottles: 48 fewer small bottles.');
    assert.equal(swapWords(checkOrder(family, { jugs: 4 })).text, 'No small bottles in this order.');
    assert.equal(swapWords(checkOrder(family, {})), null, 'nothing typed: no swap line');
  });
});

test('the answer says which parts the total includes', () => {
  inLanguage('en', () => {
    assert.deepEqual(includedParts(checkOrder({ ...family, cooking: false }, {})), ['drinking and food', 'washing and wudu', '10% for spills']);
    assert.deepEqual(includedParts(checkOrder({ ...family, cooking: false, washing: false }, {})), ['drinking and food', '10% for spills']);
    const rows = sumRows(family, checkOrder({ ...family, washing: false }, {}));
    assert.equal(rows.length, 4); // drinking, cooking, spills, total
    assert.equal(rows.at(-1).text, '52.8 L');
  });
});

test('the printed group plan: jugs, litres, the minimum reminder and the sources', () => {
  inLanguage('en', () => {
    const trip = { mode: 'group', people: 120, days: 3, weather: 'hot' };
    const p = printLines(trip, checkOrder(trip, {}));
    assert.equal(p.trip, '120 people, 3 days. Weather: Hot, over 30 °C.');
    assert.equal(p.jugs, 'Bring at least 200 big jugs'); // 120 x 3 x 9.5 L x 1.1 = 3,762 L; / 18.9 = 199.05, rounded up
    assert.equal(p.litres, '3,762 L of water in total');
    assert.match(p.minimum, /^This is a minimum\. Bring it all/);
    assert.match(p.sources, /^Sources: WHO 2003, Table 2; WHO Technical Note 9, Table 9.1; WHO Technical Note 9, Box 9.2; Amazon\.ae; Carrefour UAE\. Checked 8 Dec 2026\.$/);
    assert.equal(p.order, false, 'no order typed: no order line');
    const bought = printLines(trip, checkOrder(trip, { jugs: 150, smallBottles: 24 }));
    assert.equal(bought.order, 'Our order: big jugs: 150, small bottles (500 ml): 24, 1.5 L bottles: 0.');
    assert.match(bought.answer, /^Our check: Too little\. About [\d.,]+ L short\. Add 49 big jugs\.$/);
  });
});

test('the Arabic answers: plural forms, units joined to numbers, no English', () => {
  inLanguage('ar', () => {
    const add = (jugs) => answerWords(checkOrder({ mode: 'group', people: 200, days: 14, weather: 'hot' }, { jugs: 1549 - jugs })).lines[1];
    assert.equal(add(1), 'أضيفوا جالونًا كبيرًا واحدًا.');
    assert.equal(add(2), 'أضيفوا جالونين كبيرين.');
    assert.equal(add(3), 'أضيفوا 3 جالونات كبيرة.');
    assert.equal(add(11), 'أضيفوا 11 جالونًا كبيرًا.');
    assert.equal(add(100), 'أضيفوا 100 جالون كبير.');
    assert.equal(answerWords(checkOrder(family, { jugs: 3 })).lines[0], 'ينقص نحو 13.7 لتر.');
    assert.equal(printLines(family, checkOrder(family, {})).trip, '4 أشخاص، يومان. الطقس: عادي.');
    const allowed = (text) => text.replace(/Refill\s+Camp/g, '');
    for (const [trip, bought] of CASES) {
      for (const line of allWords(trip, bought)) assert.doesNotMatch(allowed(line), /[A-Za-z]/, line);
    }
  });
});

test('the Arabic words are a marked draft with the same keys as the English', () => {
  assert.match(read('src/features/order/strings.ar.js'), /DRAFT FOR REVIEW/);
  const base = (key) => key.replace(/\.(zero|two|few|many)$/, '.other');
  assert.deepEqual([...new Set(Object.keys(ar).map(base))].sort(), Object.keys(en).sort());
  for (const key of Object.keys(en)) assert.ok(key.startsWith('order.'), key);
  for (const key of Object.keys(en).filter((k) => k.endsWith('.other'))) {
    for (const form of ['one', 'two', 'few', 'many']) assert.ok(`${key.slice(0, -6)}.${form}` in ar, `${key}: Arabic needs the .${form} form`);
  }
});

// --- the screen -----------------------------------------------------------------------

test('the order screen is registered, valid, in the menu and open before consent', () => {
  assert.ok(FEATURES.includes(order), 'order is in src/features/registry.js');
  assert.deepEqual(featureProblems(order), []);
  const [screen] = order.screens;
  assert.equal(screen.id, 'order');
  assert.equal(screen.open, true);
  assert.equal(screen.time, 'morning');
  assert.equal(screen.titleKey, 'order.title');
  assert.deepEqual(order.menuItems, [{ screen: 'order', iconName: 'jug', labelKey: 'order.title' }]);
  assert.equal(en['order.title'], 'Check a water order');
  // No consent yet: #order still opens, the family screens do not.
  const options = { consent: false, trip: null, extraIds: ['order'], openIds: ['order'] };
  assert.equal(pickScreen('order', options), 'order');
  assert.equal(pickScreen('plan', options), 'start');
});

test('the order screen saves nothing and sends nothing', () => {
  const code = read('src/features/order/screen.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  assert.doesNotMatch(code, /ctx\.(save|store|keys|state)|localStorage|sessionStorage|indexedDB|send/);
  assert.match(read('src/features/order/order.css'), /@media print/);
});

// Checks on the Bottle Avalanche (src/features/avalanche/): the numbers come
// from planWater and describe the same water, the picture never draws too
// many things (and says so when one stands for several), the bottles pile
// up from the floor, the words are right in English and Arabic, and the
// "real results" line is shown only when the team has filled it in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { planWater } from '../src/plan.js';
import { LIMITS } from '../src/constants.js';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import { pickScreen } from '../src/ui/routes.js';
import avalanche from '../src/features/avalanche/index.js';
import { REAL_RESULTS } from '../src/features/avalanche/real-results.js';
import {
  avalancheNumbers, pictureScale, counterAt, jugLevels, MAX_DRAWN_BOTTLES, MAX_DRAWN_JUGS,
} from '../src/features/avalanche/numbers.js';
import {
  pileLayout, jugLayout, timeline, landTime, landedBy, bottlePose, jugPose, phaseAt,
} from '../src/features/avalanche/motion.js';
import {
  counterText, equalsText, finalSentence, scaleNotes, workingLine, realResultsLine,
} from '../src/features/avalanche/words.js';

const folder = new URL('../src/features/avalanche/', import.meta.url);
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const latin = (text) => text.match(/[A-Za-z]+/g);

const SMALL = { people: 1, days: 1, weather: 'normal' };
const FAMILY = { people: 4, days: 2, weather: 'normal' };
const BIGGEST = { people: 30, days: 14, weather: 'hot' };

// --- the screen is plugged in -----------------------------------------------------

test('the avalanche is registered, valid, and has a menu row', () => {
  assert.ok(FEATURES.includes(avalanche));
  assert.deepEqual(featureProblems(avalanche), []);
  assert.deepEqual(avalanche.screens.map((s) => s.id), ['avalanche']);
  assert.deepEqual(avalanche.menuItems, [{ screen: 'avalanche', iconName: 'bottle', labelKey: 'avalanche.title' }]);
});

test('#avalanche opens before consent (open: true), for judges and the audience', () => {
  const [screen] = avalanche.screens;
  assert.equal(screen.open, true);
  assert.equal(pickScreen('avalanche', { consent: false, trip: null, extraIds: ['avalanche'], openIds: ['avalanche'] }), 'avalanche');
});

test('the avalanche saves nothing (no store, no saved keys, no phone storage)', () => {
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.js'))) {
    const code = withoutComments(readFileSync(new URL(name, folder), 'utf8'));
    assert.doesNotMatch(code, /\bctx\.(save|store|keys|state)\b|localStorage|sessionStorage|indexedDB/, `${name} must not save anything`);
  }
});

test('the QR code opens this screen at the public address', () => {
  const code = withoutComments(readFileSync(new URL('index.js', folder), 'utf8'));
  assert.match(code, /class: 'avalanche-qr'/);
  assert.match(code, /screenLink\(location\.href, 'avalanche'\)/);
  assert.match(code, /qrSvg\(qrLink/);
});

// --- the numbers --------------------------------------------------------------------

test('bottles and jugs are planWater\'s DRINKING water figures (the same water)', () => {
  for (const plan of [SMALL, FAMILY, BIGGEST]) {
    const r = planWater(plan);
    const n = avalancheNumbers(plan);
    assert.equal(n.bottles, r.smallBottlesEquivalent);
    assert.equal(n.jugs, r.drinkingJugRefills);
    assert.equal(n.litres, r.drinkingLitres);
  }
  // Not planWater's `jugs`, which adds cooking, washing and the reserve.
  assert.notEqual(avalancheNumbers(FAMILY).jugs, planWater(FAMILY).jugs);
});

test('the numbers for a small, a family and the biggest trip', () => {
  const small = avalancheNumbers(SMALL);
  assert.deepEqual([small.bottles, small.jugs, small.bottleScale, small.jugScale], [6, 1, 1, 1]);
  assert.deepEqual(small.jugLevels.map((l) => Math.round(l * 100)), [16]); // 3 L of 18.9 L

  const family = avalancheNumbers(FAMILY);
  assert.deepEqual([family.bottles, family.jugs, family.bottlesDrawn, family.jugsDrawn], [48, 2, 48, 2]);
  assert.equal(family.jugLevels[0], 1);
  assert.ok(family.jugLevels[1] > 0.2 && family.jugLevels[1] < 0.3); // 5.1 L in the second jug

  const biggest = avalancheNumbers(BIGGEST);
  assert.deepEqual([biggest.bottles, biggest.jugs], [3780, 100]); // 1890 L of drinking water
  assert.deepEqual([biggest.bottleScale, biggest.bottlesDrawn], [10, 378]);
  assert.deepEqual([biggest.jugScale, biggest.jugsDrawn], [10, 10]);
  assert.ok(biggest.jugLevels.every((l) => l > 0.999));
});

test('every trip the app allows: never too many pictures, and the water always fits', () => {
  for (const weather of ['normal', 'hot']) {
    for (let people = LIMITS.people.min; people <= LIMITS.people.max; people += 1) {
      for (let days = LIMITS.days.min; days <= LIMITS.days.max; days += 1) {
        const n = avalancheNumbers({ people, days, weather });
        assert.ok(n.bottlesDrawn <= MAX_DRAWN_BOTTLES && n.bottlesDrawn >= 1);
        assert.ok(n.jugsDrawn <= MAX_DRAWN_JUGS && n.jugsDrawn >= 1);
        assert.ok(n.bottles * n.bottleLitres >= n.litres - 1e-9, 'the bottles hold all the water');
        assert.ok(n.jugs * n.jugLitres >= n.litres - 1e-9, 'the jugs hold all the water');
        assert.ok((n.jugs - 1) * n.jugLitres < n.litres, 'not one jug too many');
        assert.equal(n.jugLevels.length, n.jugsDrawn);
      }
    }
  }
});

test('each picture stands for 1, 2, 5, 10... things, never more than the limit', () => {
  assert.equal(pictureScale(48, 400), 1);
  assert.equal(pictureScale(400, 400), 1);
  assert.equal(pictureScale(401, 400), 2);
  assert.equal(pictureScale(3780, 400), 10);
  assert.equal(pictureScale(12, 12), 1);
  assert.equal(pictureScale(13, 12), 2);
  assert.equal(pictureScale(100, 12), 10);
  assert.deepEqual(jugLevels({ litres: 24, jugLitres: 18.9, pictures: 2, scale: 1 }).map((l) => Math.round(l * 100)), [100, 27]);
});

test('the counter goes up with the landed bottles and ends on the exact total', () => {
  const at = (landed) => counterAt({ landed, drawn: 378, scale: 10, total: 3780 });
  assert.equal(at(0), 0);
  assert.equal(at(1), 10);
  assert.equal(at(377), 3770);
  assert.equal(at(378), 3780);
  // 3781 bottles: 379 pictures, but the counter never shows 3790.
  assert.equal(counterAt({ landed: 379, drawn: 379, scale: 10, total: 3781 }), 3781);
  assert.equal(counterAt({ landed: 378, drawn: 379, scale: 10, total: 3781 }), 3780);
});

// --- where things go, and when --------------------------------------------------------

test('the bottles pile up from the floor and fill the picture', () => {
  const box = { width: 800, height: 560 };
  const pile = pileLayout(378, box);
  assert.equal(pile.x.length, 378);
  assert.ok(pile.x instanceof Float32Array, 'typed arrays: one block of memory per show');
  for (let i = 0; i < pile.count; i += 1) {
    assert.ok(pile.x[i] >= 0 && pile.x[i] <= box.width, `bottle ${i} x`);
    assert.ok(pile.y[i] >= 0 && pile.y[i] <= box.height, `bottle ${i} y`);
  }
  // The first ones land on the floor, the last ones near the top.
  const rowH = pile.length * 0.44;
  let onFloor = 0;
  for (let i = 0; i < pile.cols; i += 1) if (pile.y[i] > box.height - rowH) onFloor += 1;
  assert.ok(onFloor >= pile.cols * 0.5, 'bottom row first');
  assert.ok(Math.min(...pile.y) < box.height * 0.2, 'the heap reaches the top');
  // A few bottles lie on the floor instead of making a tower.
  const few = pileLayout(6, { width: 1000, height: 800 });
  assert.equal(few.rows, 1);
});

// How close two bottles are, as the smallest gap between their middle lines
// (a bottle is a line with round ends). Two bottles that just touch are 1 thickness apart.
function bottleDistance(pile, i, j) {
  const half = (k) => {
    const reach = (pile.length / 2 - pile.thickness / 2);
    return [-Math.sin(pile.angle[k]) * reach, Math.cos(pile.angle[k]) * reach];
  };
  const [ax, ay] = half(i);
  const [bx, by] = half(j);
  let best = Infinity;
  for (let s = 0; s <= 40; s += 1) {
    for (let u = 0; u <= 40; u += 1) {
      const p = (s / 20 - 1);
      const q = (u / 20 - 1);
      best = Math.min(best, Math.hypot(pile.x[i] + ax * p - pile.x[j] - bx * q, pile.y[i] + ay * p - pile.y[j] - by * q));
    }
  }
  return best;
}

test('settled bottles never overlap (for 10, 48 and the most bottles drawn), and stay inside the box', () => {
  for (const [count, box] of [[10, { width: 800, height: 560 }], [48, { width: 360, height: 420 }], [48, { width: 800, height: 560 }], [MAX_DRAWN_BOTTLES, { width: 800, height: 560 }], [MAX_DRAWN_BOTTLES, { width: 210, height: 380 }]]) {
    const pile = pileLayout(count, box);
    for (let i = 0; i < count; i += 1) {
      assert.ok(pile.y[i] + pile.thickness / 2 <= box.height + 1e-3, `${count}: bottle ${i} is on or above the floor`);
      assert.ok(pile.x[i] - pile.length / 2 * 0.9 >= -1 && pile.x[i] + pile.length / 2 * 0.9 <= box.width + 1, `${count}: bottle ${i} is inside sideways`);
    }
    for (let i = 0; i < count; i += 1) {
      for (let j = 0; j < i; j += 1) {
        if (Math.hypot(pile.x[i] - pile.x[j], pile.y[i] - pile.y[j]) > pile.length) continue; // too far apart to touch
        assert.ok(bottleDistance(pile, i, j) >= pile.thickness * 0.85, `${count}: bottles ${j} and ${i} overlap`);
      }
    }
  }
});

test('the same pile every time (seeded), and a bottle lands on the ones before it', () => {
  const a = pileLayout(48, { width: 400, height: 500 });
  const b = pileLayout(48, { width: 400, height: 500 });
  assert.deepEqual(Array.from(a.x), Array.from(b.x));
  assert.deepEqual(Array.from(a.y), Array.from(b.y));
  assert.notDeepEqual(Array.from(a.x), Array.from(pileLayout(48, { width: 400, height: 500, seed: 8 }).x));
});

test('the jugs stand on the floor, below the words, inside the picture', () => {
  for (const count of [1, 2, 6, 7, 12]) {
    const spots = jugLayout(count, { width: 400, top: 150, bottom: 520 });
    assert.equal(spots.length, count);
    for (const spot of spots) {
      assert.ok(spot.x >= 0 && spot.x + spot.w <= 400, `${count} jugs fit across`);
      assert.ok(spot.y >= 150 - 1e-9, `${count} jugs stay below the words`);
      assert.ok(spot.y + spot.w * 2 <= 520 + 1e-9, `${count} jugs stand on the floor`);
    }
    const front = spots[spots.length - 1];
    assert.ok(Math.abs(front.y + front.w * 2 - 520) < 1e-9, 'the front row stands on the floor');
  }
});

test('the show is quick at any size, and lands every bottle in order', () => {
  for (const plan of [SMALL, FAMILY, BIGGEST]) {
    const n = avalancheNumbers(plan);
    const tl = timeline(n.bottlesDrawn, n.jugsDrawn);
    assert.ok(tl.rain >= 2 && tl.rain <= 5);
    assert.ok(tl.end < 13, `the whole show takes ${tl.end.toFixed(1)} s`);
    for (let i = 1; i < n.bottlesDrawn; i += 1) assert.ok(landTime(i, n.bottlesDrawn, tl) > landTime(i - 1, n.bottlesDrawn, tl));
    assert.equal(landedBy(0, n.bottlesDrawn, tl), 0);
    assert.equal(landedBy(tl.lastLand, n.bottlesDrawn, tl), n.bottlesDrawn);
    assert.equal(landedBy(landTime(10, n.bottlesDrawn, tl), n.bottlesDrawn, tl), Math.min(11, n.bottlesDrawn));
    assert.deepEqual([0, tl.sweepStart, tl.jugsStart + tl.jugFall, tl.end].map((t) => phaseAt(t, tl)), ['rain', 'sweep', 'jugs', 'done']);
  }
});

test('a bottle appears above the top, falls, and stops exactly on its spot', () => {
  const pile = pileLayout(48, { width: 400, height: 500 });
  const tl = timeline(48, 2);
  const pose = {};
  const i = 30;
  const land = landTime(i, 48, tl);
  bottlePose(pile, i, 0, tl, pose);
  assert.equal(pose.visible, false, 'not there before it starts falling');
  bottlePose(pile, i, land - 0.05, tl, pose);
  assert.ok(pose.visible && pose.y < pile.y[i], 'still falling, above its spot');
  bottlePose(pile, i, land + tl.settle + 0.01, tl, pose);
  assert.ok(pose.settled);
  assert.equal(pose.y, pile.y[i]);
  assert.equal(pose.x, pile.x[i]);
  // The same object is reused: nothing new is made per frame.
  assert.equal(bottlePose(pile, i, land, tl, pose), pose);

  const [spot] = jugLayout(1, { width: 400, bottom: 500 });
  const jug = {};
  jugPose(spot, 0, tl.jugsStart - 0.01, tl, jug);
  assert.equal(jug.visible, false);
  jugPose(spot, 0, tl.end, tl, jug);
  assert.ok(jug.settled);
  assert.equal(jug.y, spot.y);
});

// --- the words ------------------------------------------------------------------------

test('the final sentence, in English and Arabic', () => {
  assert.equal(finalSentence('en', avalancheNumbers(FAMILY)), '48 small bottles → 2 jugs, used again and again.');
  assert.equal(finalSentence('en', avalancheNumbers(SMALL)), '6 small bottles → 1 jug, used again and again.');
  assert.equal(finalSentence('en', avalancheNumbers(BIGGEST)), '3,780 small bottles → 100 jugs, used again and again.');
  // Arabic reads right to left, so its arrow points left.
  assert.equal(finalSentence('ar', avalancheNumbers(FAMILY)), '48 عبوة صغيرة ← جالونان، لإعادة التعبئة مرة بعد مرة.');
  assert.equal(finalSentence('ar', avalancheNumbers(SMALL)), '6 عبوات صغيرة ← جالون واحد، لإعادة التعبئة مرة بعد مرة.');
  assert.equal(finalSentence('ar', avalancheNumbers(BIGGEST)), '3,780 عبوة صغيرة ← 100 جالون، لإعادة التعبئة مرة بعد مرة.');
  assert.equal(finalSentence('ar', { bottles: 30, jugs: 5 }), '30 عبوة صغيرة ← 5 جالونات، لإعادة التعبئة مرة بعد مرة.');
});

test('the counter and the jugs line, in English and Arabic', () => {
  assert.equal(counterText('en', 0), '0 bottles');
  assert.equal(counterText('en', 1), '1 bottle');
  assert.equal(counterText('en', 3780), '3,780 bottles');
  assert.equal(counterText('ar', 2), 'عبوتان');
  assert.equal(counterText('ar', 7), '7 عبوات');
  assert.equal(counterText('ar', 60), '60 عبوة');
  assert.equal(equalsText('en', 2), '= 2 big jugs');
  assert.equal(equalsText('en', 1), '= 1 big jug');
  assert.equal(equalsText('ar', 2), '= جالونان كبيران');
  assert.equal(equalsText('ar', 100), '= 100 جالون كبير');
});

test('the picture says when each bottle or jug stands for several', () => {
  assert.deepEqual(scaleNotes('en', avalancheNumbers(FAMILY)), []);
  assert.deepEqual(scaleNotes('en', avalancheNumbers(BIGGEST)), [
    'Each bottle in the picture stands for 10 bottles.',
    'Each jug in the picture stands for 10 jugs.',
  ]);
  assert.deepEqual(scaleNotes('ar', avalancheNumbers(BIGGEST)), [
    'كل عبوة في الصورة تمثّل 10 من العبوات.',
    'كل جالون في الصورة يمثّل 10 من الجالونات.',
  ]);
});

test('"How we worked it out" names the sources, in English and Arabic', () => {
  assert.equal(workingLine('en', avalancheNumbers(FAMILY)),
    '4 people × 2 days × 3 L of drinking water a day (WHO Technical Note 9, Table 9.1) = 24 L. '
    + 'That fills 48 small bottles of 500 ml (Carrefour UAE), or 2 big jugs of 18.9 L (Amazon.ae), rounded up.');
  assert.match(workingLine('en', avalancheNumbers(BIGGEST)), /^30 people × 14 days × 4\.5 L .*\(WHO 2003, Table 2\) = 1,890 L\. That fills 3,780 small bottles/);
  const arabic = workingLine('ar', avalancheNumbers(BIGGEST));
  assert.match(arabic, /منظمة الصحة العالمية 2003/);
  assert.match(arabic, /1,890 لتر/);
  assert.equal(latin(arabic), null, 'no English in the Arabic sentence');
});

// --- our real results -------------------------------------------------------------------

test('real results: nothing is shown while the file says null', () => {
  assert.ok(REAL_RESULTS === null || realResultsLine('en', REAL_RESULTS) !== null,
    'real-results.js must be null or a valid { bottlesBefore, bottlesAfter }');
  assert.equal(realResultsLine('en', null), null);
  assert.equal(realResultsLine('ar', null), null);
});

test('real results: once filled in, one line in English and Arabic', () => {
  const filled = { bottlesBefore: 120, bottlesAfter: 8 };
  assert.equal(realResultsLine('en', filled).text, 'At our gathering: 120 bottles → 8 bottles');
  assert.equal(realResultsLine('ar', filled).text, 'في تجمّعنا: 120 عبوة ← 8 عبوات');
  const named = { ...filled, label: { en: 'Liwa, 12 Dec', ar: 'ليوا، 12 ديسمبر' } };
  assert.equal(realResultsLine('en', named).text, 'Liwa, 12 Dec: 120 bottles → 8 bottles');
  assert.equal(realResultsLine('ar', named).label, 'ليوا، 12 ديسمبر');
  assert.equal(realResultsLine('ar', { ...filled, label: 'Liwa' }).label, 'Liwa');
});

test('real results: a typo leaves the line out instead of showing "undefined"', () => {
  for (const wrong of [{}, { bottlesBefore: 120 }, { bottlesBefore: '120', bottlesAfter: 8 }, { bottlesBefore: 2.5, bottlesAfter: 1 }, { bottlesBefore: -1, bottlesAfter: 0 }, 'lots']) {
    assert.equal(realResultsLine('en', wrong), null, JSON.stringify(wrong));
  }
});

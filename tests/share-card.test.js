// Checks on the share card (src/features/share-card/): the words on the
// picture are honest in every case, in English and Arabic; nothing private
// gets on it; every line fits; and sharing never crashes when a phone says no.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tripResults } from '../src/trip.js';
import { makeDemoState } from '../src/store.js';
import { setLanguage } from '../src/strings.js';
import shareCard from '../src/features/share-card/index.js';
import en from '../src/features/share-card/strings.en.js';
import ar from '../src/features/share-card/strings.ar.js';
import { cardLines, cardKind, cardAltText, SHARE_URL } from '../src/features/share-card/lines.js';
import {
  layoutCard, wrapWords, balancedWrap, toneFor, fontFor, COLOURS, BOX, CARD_WIDTH, CARD_HEIGHT,
} from '../src/features/share-card/draw.js';
import { canShareFile, sharePicture, canCopyPicture, copyPicture } from '../src/features/share-card/share.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// A finished trip, run through the app's real results maths (src/trip.js).
// `before` = the last trip, or null; `now` = this trip.
function results({ before, now }) {
  return tripResults({
    code: 'RC-TEST',
    plan: { people: now.people, days: now.days, weather: 'normal' },
    baseline: before,
    counters: { bottlesOpened: now.bottles, jugFills: 3 },
    // Private words a family might type: they must never reach the picture.
    end: { actualPeople: now.people, actualDays: now.days, bottlesInRubbish: now.bottles, annoying: 'Fatima Al Mansoori 050 123 4567', other: 'Our tent at Liwa' },
  });
}

const CASES = {
  held: results({ before: { people: 4, days: 2, bottles: 36 }, now: { people: 4, days: 2, bottles: 8 } }),
  heldNoneAvoided: results({ before: { people: 4, days: 3, bottles: 1 }, now: { people: 1, days: 1, bottles: 0 } }),
  fewer: results({ before: { people: 4, days: 2, bottles: 36 }, now: { people: 4, days: 2, bottles: 24 } }),
  fewerNoneAvoided: results({ before: { people: 1, days: 10, bottles: 4 }, now: { people: 2, days: 3, bottles: 2 } }),
  same: results({ before: { people: 4, days: 2, bottles: 8 }, now: { people: 4, days: 2, bottles: 8 } }),
  minusZero: results({ before: { people: 1, days: 1, bottles: 200 }, now: { people: 1, days: 1, bottles: 199 } }),
  more: results({ before: { people: 4, days: 2, bottles: 8 }, now: { people: 4, days: 2, bottles: 12 } }),
  noBaseline: results({ before: null, now: { people: 4, days: 2, bottles: 5 } }),
  noBaselineOne: results({ before: null, now: { people: 1, days: 1, bottles: 1 } }),
  noBaselineZero: results({ before: null, now: { people: 3, days: 2, bottles: 0 } }),
  zeroBeforeZero: results({ before: { people: 4, days: 2, bottles: 0 }, now: { people: 4, days: 2, bottles: 0 } }),
  zeroBeforeSome: results({ before: { people: 4, days: 2, bottles: 0 }, now: { people: 4, days: 2, bottles: 3 } }),
};

const texts = (lines) => lines.map((line) => line.text);
const roles = (lines) => lines.map((line) => line.role);
const all = (lines) => texts(lines).join(' | ');

// --- the stories, case by case (English) -------------------------------------------

test('the fixtures really are the cases they are named after', () => {
  assert.equal(CASES.held.claimHeld, true);
  assert.equal(CASES.heldNoneAvoided.claimHeld, true);
  assert.equal(CASES.heldNoneAvoided.bottlesAvoided, 0);
  assert.equal(CASES.fewer.claimHeld, false);
  assert.ok(CASES.fewer.changePct < 0 && CASES.fewer.changePct > -50);
  assert.ok(CASES.fewerNoneAvoided.changePct < 0);
  assert.equal(CASES.fewerNoneAvoided.bottlesAvoided, 0);
  assert.ok(Object.is(CASES.minusZero.changePct, -0), 'Math.trunc gives -0 here');
  assert.ok(CASES.more.changePct > 0);
  assert.equal(CASES.noBaseline.changePct, null);
  assert.equal(CASES.zeroBeforeZero.changePct, null);
  assert.equal(CASES.zeroBeforeSome.bottlesAvoided, -3, 'a 0-bottle last trip still gives a negative "avoided"');
  const kinds = Object.fromEntries(Object.entries(CASES).map(([name, r]) => [name, cardKind(r)]));
  assert.deepEqual(kinds, {
    held: 'held', heldNoneAvoided: 'held', fewer: 'fewer', fewerNoneAvoided: 'fewer',
    same: 'same', minusZero: 'same', more: 'more',
    noBaseline: 'this-trip', noBaselineOne: 'this-trip', noBaselineZero: 'this-trip',
    zeroBeforeZero: 'zero-before', zeroBeforeSome: 'zero-before',
  });
});

test('claim held: the big % fewer, bottles kept out, and "Goal reached"', () => {
  const lines = cardLines(CASES.held, 'en');
  assert.deepEqual(roles(lines), ['brand', 'eyebrow', 'big', 'bigWords', 'detail', 'detail', 'badge', 'size', 'footer']);
  assert.deepEqual(texts(lines), [
    'Refill Camp',
    'Our desert camping trip',
    '77%',
    'fewer plastic water bottles',
    'per person per day, compared with our last camping trip',
    '28 bottles kept out of the desert',
    'Goal reached: at least 50% fewer',
    'Trip: 4 people, 2 days',
    'Refill Camp, a TechNebula project for Tatweer Hackathon',
  ]);
});

test('claim held but 0 bottles avoided after rounding: no "0 bottles kept out" line', () => {
  const lines = cardLines(CASES.heldNoneAvoided, 'en');
  assert.match(all(lines), /100%/);
  assert.match(all(lines), /Goal reached/);
  assert.doesNotMatch(all(lines), /kept out/);
});

test('fewer but under 50%: celebrates the bottles kept out, never says the claim held', () => {
  const lines = cardLines(CASES.fewer, 'en');
  assert.deepEqual(texts(lines).slice(2), [
    '12',
    'bottles kept out of the desert',
    '33% fewer plastic water bottles per person per day than our last camping trip.',
    'Next trip, we\'re aiming for 50% fewer.',
    'Trip: 4 people, 2 days',
    'Refill Camp, a TechNebula project for Tatweer Hackathon',
  ]);
  assert.ok(!roles(lines).includes('badge'));
  assert.doesNotMatch(all(lines), /held|reached|claim/i);
});

test('fewer, but 0 bottles avoided after rounding: shows the % instead of "0 bottles"', () => {
  const lines = cardLines(CASES.fewerNoneAvoided, 'en');
  assert.equal(texts(lines)[2], '16%');
  assert.equal(texts(lines)[3], 'fewer plastic water bottles');
  assert.doesNotMatch(all(lines), /kept out|held|reached/i);
  assert.match(all(lines), /aiming for 50% fewer/);
});

test('the same as last time (also when the change is -0): "about the same", never "-0"', () => {
  for (const r of [CASES.same, CASES.minusZero]) {
    const lines = cardLines(r, 'en');
    assert.match(all(lines), /About the same per person per day/);
    assert.doesNotMatch(all(lines), /-0|held|reached|kept out/i);
  }
  assert.equal(texts(cardLines(CASES.same, 'en'))[2], '8');
});

test('more bottles than last time: honest and kind, no "kept out", no goal badge', () => {
  const lines = cardLines(CASES.more, 'en');
  assert.deepEqual(texts(lines).slice(2, 6), [
    '12',
    'plastic water bottles on this trip',
    'That\'s 50% more per person per day than our last camping trip.',
    'Counting them was the first step. Next trip: more refills, fewer bottles.',
  ]);
  assert.ok(!roles(lines).includes('badge'));
  assert.doesNotMatch(all(lines), /kept out|held|reached|fewer plastic/i);
});

test('no last trip: this trip\'s numbers only, and no % anywhere', () => {
  const lines = cardLines(CASES.noBaseline, 'en');
  assert.deepEqual(texts(lines).slice(2, 6), [
    '5',
    'plastic water bottles on this trip',
    'That\'s 0.63 per person per day.',
    'We planned our water in big refill jugs and counted our bottles.',
  ]);
  assert.doesNotMatch(all(lines), /%|last camping trip|kept out|held|reached/i);
});

test('one bottle, one person, one day: singular words', () => {
  const lines = cardLines(CASES.noBaselineOne, 'en');
  assert.equal(texts(lines)[3], 'plastic water bottle on this trip');
  assert.ok(texts(lines).includes('Trip: 1 person, 1 day'));
});

test('zero bottles with no last trip: no silly "0 per person per day"', () => {
  const lines = cardLines(CASES.noBaselineZero, 'en');
  assert.equal(texts(lines)[2], '0');
  assert.doesNotMatch(all(lines), /per person per day|%/);
});

test('last trip had 0 bottles: no % (it can\'t be worked out), honest words both ways', () => {
  assert.match(all(cardLines(CASES.zeroBeforeZero, 'en')), /Zero on our last camping trip too!/);
  const some = cardLines(CASES.zeroBeforeSome, 'en');
  assert.equal(texts(some)[2], '3');
  assert.match(all(some), /Our last camping trip had none/);
  for (const r of [CASES.zeroBeforeZero, CASES.zeroBeforeSome]) assert.doesNotMatch(all(cardLines(r, 'en')), /%|kept out|held|reached/i);
});

test('no bottle count at all: no picture, and the widget shows nothing', () => {
  const r = { bottlesCounted: null, changePct: null, claimHeld: null };
  assert.equal(cardKind(r), 'none');
  assert.deepEqual(cardLines(r, 'en'), []);
  assert.deepEqual(cardLines(undefined, 'en'), []);
  assert.equal(shareCard.resultsWidgets[0].render({ results: r, isDemo: false }), null);
});

// --- options: trip code, link, example mode ------------------------------------------

test('the trip code is only on the picture when the family ticks the box', () => {
  for (const lang of ['en', 'ar']) {
    assert.doesNotMatch(all(cardLines(CASES.held, lang, { code: 'RC-TEST' })), /RC-TEST/);
    assert.doesNotMatch(all(cardLines(CASES.held, lang, { code: 'RC-TEST', showCode: false })), /RC-TEST/);
    assert.doesNotMatch(all(cardLines(CASES.held, lang, { code: 'RC-TEST', showCode: 'yes' })), /RC-TEST/, 'only true counts');
    const shown = cardLines(CASES.held, lang, { code: 'RC-TEST', showCode: true });
    assert.equal(shown.filter((line) => line.role === 'code').length, 1);
    assert.match(shown.find((line) => line.role === 'code').text, /RC-TEST/);
  }
  assert.ok(texts(cardLines(CASES.held, 'en', { code: 'RC-TEST', showCode: true })).includes('Trip code: RC-TEST'));
  // Ticked, but no code: no empty "Trip code:" line.
  assert.ok(!roles(cardLines(CASES.held, 'en', { code: '  ', showCode: true })).includes('code'));
});

test('the link line comes from SHARE_URL, and is hidden while it is empty', () => {
  assert.equal(SHARE_URL, '', 'no public address yet');
  assert.ok(!roles(cardLines(CASES.held, 'en')).includes('link'));
  const withLink = cardLines(CASES.held, 'en', { shareUrl: 'https://technebula.github.io/refill-camp/' });
  assert.equal(withLink.find((line) => line.role === 'link').text, 'technebula.github.io/refill-camp/');
  assert.ok(!roles(cardLines(CASES.held, 'en', { shareUrl: '   ' })).includes('link'));
});

test('example mode adds a big EXAMPLE stamp; real trips never get one', () => {
  assert.ok(!roles(cardLines(CASES.held, 'en')).includes('watermark'));
  assert.equal(cardLines(CASES.held, 'en', { demo: true }).at(-1).text, 'EXAMPLE');
  assert.equal(cardLines(CASES.held, 'ar', { demo: true }).at(-1).text, 'مثال');
  // The app's own example trip is the "held" story.
  const demo = tripResults(makeDemoState().trip);
  assert.equal(cardKind(demo), 'held');
  assert.equal(texts(cardLines(demo, 'en', { demo: true }))[2], '77%');
});

// --- rules that hold for EVERY case, in both languages ------------------------------

const OPTION_SETS = [
  {},
  { code: 'RC-TEST', showCode: true },
  { shareUrl: 'https://technebula.github.io/refill-camp/' },
  { demo: true },
];

test('every case, both languages: honest, complete and private', () => {
  for (const [name, r] of Object.entries(CASES)) {
    for (const lang of ['en', 'ar']) {
      for (const options of OPTION_SETS) {
        const label = `${name} / ${lang} / ${JSON.stringify(options)}`;
        const lines = cardLines(r, lang, options);
        const text = all(lines);
        assert.ok(lines.length >= 5, label);
        for (const line of lines) {
          assert.equal(typeof line.text, 'string', label);
          assert.ok(line.text.trim().length > 0, `${label}: empty ${line.role} line`);
          assert.doesNotMatch(line.text, /[{}]|NaN|undefined|null|Infinity|not entered|share-card\./, `${label}: ${line.text}`);
          assert.doesNotMatch(line.text, /(^|[^\d])-0(?!\d)/, `${label}: "-0" in ${line.text}`);
        }
        // Never a % that can't be worked out.
        if (r.changePct === null) assert.doesNotMatch(text, /%/, label);
        // "Goal reached" only when the claim really held.
        assert.equal(roles(lines).includes('badge'), r.claimHeld === true, label);
        // Private words typed on the After screen never get on the picture.
        assert.doesNotMatch(text, /Fatima|050|Liwa|tent/i, label);
        // The code only when ticked; the stamp only in example mode.
        assert.equal(/RC-TEST/.test(text), options.showCode === true, label);
        assert.equal(roles(lines).includes('watermark'), options.demo === true, label);
        assert.equal(roles(lines).includes('link'), Boolean(options.shareUrl), label);
        // Arabic: Arabic words, with 0-9 digits (not ٠-٩).
        if (lang === 'ar') {
          assert.doesNotMatch(text, /[٠-٩]/, label);
          assert.ok(lines.filter((l) => /[؀-ۿ]/.test(l.text)).length >= 4, `${label}: expected Arabic words`);
        }
      }
    }
  }
});

test('English never mentions the goal as reached unless it was', () => {
  for (const [name, r] of Object.entries(CASES)) {
    const text = all(cardLines(r, 'en'));
    assert.equal(/Goal reached/.test(text), r.claimHeld === true, name);
    assert.doesNotMatch(text, /claim/i, `${name}: the card speaks plainly, "goal" not "claim"`);
  }
});

test('Arabic card: the held story in Arabic, with Arabic plurals', () => {
  const lines = cardLines(CASES.held, 'ar');
  assert.equal(lines[2].text, '77%');
  assert.equal(lines[3].text, 'زجاجات مياه بلاستيكية أقل');
  assert.ok(texts(lines).includes('28 زجاجة أبعدناها عن الصحراء'), '11-99 uses the "many" form');
  assert.ok(texts(lines).includes('حققنا الهدف: أقل بنسبة 50% على الأقل'));
  assert.ok(texts(lines).includes('الرحلة: 4 أشخاص، يومان'), '3-10 people uses "few"; 2 days is "يومان"');
  assert.ok(texts(cardLines(CASES.noBaselineOne, 'ar')).includes('الرحلة: شخص واحد، يوم واحد'));
});

test('cardLines uses the language it is given, not the app\'s current one', () => {
  try {
    setLanguage('ar');
    assert.equal(cardLines(CASES.held, 'en')[1].text, 'Our desert camping trip');
  } finally {
    setLanguage('en');
  }
  assert.equal(cardLines(CASES.held, 'ar')[1].text, 'رحلة تخييمنا في الصحراء');
  // An unknown language falls back to English words.
  assert.equal(cardLines(CASES.held, 'xx')[1].text, 'Our desert camping trip');
});

test('the alt text says everything the picture says', () => {
  const lines = cardLines(CASES.held, 'en', { demo: true });
  const alt = cardAltText(lines);
  for (const line of lines) assert.ok(alt.includes(line.text), line.text);
  assert.match(alt, /^Refill Camp\. Our desert camping trip\. 77%\./);
});

// --- the words files ----------------------------------------------------------------

test('Arabic draft: same keys as English, same placeholders, marked as a draft', () => {
  const base = (key) => key.replace(/\.(zero|one|two|few|many|other)$/, '');
  const isPlural = (key) => base(key) !== key;
  const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const key of Object.keys(en)) {
    if (isPlural(key)) assert.ok(`${base(key)}.other` in ar, `Arabic is missing ${base(key)}.other`);
    else assert.ok(key in ar, `Arabic is missing ${key}`);
  }
  for (const [key, text] of Object.entries(ar)) {
    assert.ok(key.startsWith('share-card.'), key);
    if (isPlural(key)) {
      assert.ok(`${base(key)}.other` in en, `English has no ${base(key)}.other for ${key}`);
      // Arabic may write "one" and "two" in words, without {n}.
      for (const name of holes(text).split(',').filter(Boolean)) assert.match(en[`${base(key)}.other`], new RegExp(`\\{${name}\\}`), key);
    } else {
      assert.ok(key in en, `${key} is not in English`);
      assert.equal(holes(text), holes(en[key]), `placeholders differ for ${key}`);
    }
    assert.doesNotMatch(text, /[٠-٩]/, `${key}: use 0-9 digits`);
  }
  assert.match(read('src/features/share-card/strings.ar.js').split('\n')[0], /DRAFT FOR REVIEW/);
});

// --- layout: every line fits, in both directions ------------------------------------

// A pretend ruler: each letter is half as wide as the font size (about
// right for these fonts, a bit wide for Arabic, so it errs on the safe side).
const sizeOf = (font) => Number(/(\d+)px/.exec(font)[1]);
const measure = (text, font) => [...text].length * sizeOf(font) * 0.5;

test('wrapWords breaks at spaces and keeps every row within the width', () => {
  const ruler = (t) => t.length * 10;
  assert.deepEqual(wrapWords('one two three four', 90, ruler), ['one two', 'three', 'four']);
  assert.deepEqual(wrapWords('short', 500, ruler), ['short']);
  assert.deepEqual(wrapWords('', 500, ruler), []);
  // A word too long for the width gets its own row (layoutCard then shrinks).
  assert.deepEqual(wrapWords('a enormousword b', 50, ruler), ['a', 'enormousword', 'b']);
});

test('balancedWrap evens out the rows: no lonely last word', () => {
  const ruler = (t) => t.length * 10;
  assert.deepEqual(wrapWords('plastic water bottles on this trip', 300, ruler), ['plastic water bottles on this', 'trip']);
  assert.deepEqual(balancedWrap('plastic water bottles on this trip', 300, ruler), ['plastic water', 'bottles on this trip']);
  assert.deepEqual(balancedWrap('short', 300, ruler), ['short']);
  for (const row of balancedWrap('per person per day, compared with our last camping trip', 400, ruler)) assert.ok(ruler(row) <= 400);
});

test('every case fits on the picture, in English (left) and Arabic (right)', () => {
  const textWidth = CARD_WIDTH - 2 * BOX.pad;
  for (const [name, r] of Object.entries(CASES)) {
    for (const lang of ['en', 'ar']) {
      const dir = lang === 'ar' ? 'rtl' : 'ltr';
      const lines = cardLines(r, lang, { code: 'RC-TEST', showCode: true, shareUrl: 'https://technebula.github.io/refill-camp/', demo: true });
      const plan = layoutCard(lines, measure, { dir, tone: toneFor(cardKind(r)) });
      const label = `${name} / ${lang}`;
      assert.ok(plan.fits, `${label} does not fit (scale ${plan.scale})`);
      assert.ok(plan.flowBottom <= BOX.flowEnd, label);
      assert.ok(plan.bandTop >= BOX.bandTop, label);
      const textOps = plan.ops.filter((op) => op.kind === 'text');
      // Every line of the words got drawn.
      for (const line of lines.filter((l) => l.role !== 'watermark')) {
        const drawn = textOps.filter((op) => op.role === line.role).map((op) => op.text).join(' ');
        assert.ok(drawn.includes(line.text.split(' ')[0]), `${label}: ${line.role} missing`);
      }
      for (const op of textOps) {
        assert.ok(measure(op.text, op.font) <= textWidth, `${label}: "${op.text}" is too wide`);
        assert.ok(op.y > 0 && op.y < CARD_HEIGHT, label);
        if (dir === 'rtl') {
          assert.equal(op.align, 'right', label);
        } else {
          assert.equal(op.align, 'left', label);
        }
        assert.equal(op.direction, op.role === 'link' ? 'ltr' : dir, `${label}: ${op.role}`);
      }
      assert.equal(plan.ops.filter((op) => op.kind === 'watermark').length, 1, label);
    }
  }
});

test('long words make the text smaller instead of running off the picture', () => {
  const lines = cardLines(CASES.held, 'en');
  const normal = layoutCard(lines, measure);
  assert.ok(normal.fits);
  assert.ok(normal.scale >= 0.8, `the usual card stays big (scale ${normal.scale})`);
  const crowded = [...lines.slice(0, 4), ...Array.from({ length: 4 }, () => ({ role: 'detail', text: 'A rather long line of words that needs two rows' })), ...lines.slice(4)];
  const plan = layoutCard(crowded, measure);
  assert.ok(plan.scale < normal.scale);
  assert.ok(plan.fits);
});

test('the big number is blue for fewer bottles, pink for more, brown otherwise', () => {
  assert.equal(toneFor('held'), 'good');
  assert.equal(toneFor('fewer'), 'good');
  assert.equal(toneFor('more'), 'bad');
  assert.equal(toneFor('this-trip'), 'neutral');
  const bigColour = (kind) => layoutCard(cardLines(CASES[kind], 'en'), measure, { tone: toneFor(cardKind(CASES[kind])) })
    .ops.find((op) => op.role === 'big').colour;
  assert.equal(bigColour('held'), COLOURS.waterInk);
  assert.equal(bigColour('more'), COLOURS.plasticInk);
  assert.equal(bigColour('noBaseline'), COLOURS.duneInk);
  assert.match(fontFor('big'), /^700 \d+px "Reem Kufi"/);
  assert.match(fontFor('detail'), /^400 \d+px "Readex Pro"/);
});

test('the picture only uses the app\'s own colours (from base.css)', () => {
  const base = read('src/ui/base.css').toLowerCase();
  for (const [name, hex] of Object.entries(COLOURS)) assert.ok(base.includes(hex), `${name} ${hex} is not a base.css colour`);
  assert.equal(CARD_WIDTH, 1080);
  assert.equal(CARD_HEIGHT, 1350);
});

// --- sharing: every refusal is caught -------------------------------------------------

const file = { name: 'refill-camp-result.png', type: 'image/png' };

test('share: uses the share menu only when it takes files, and catches every "no"', async () => {
  assert.equal(canShareFile({}, file), false);
  assert.equal(canShareFile(undefined, file), false);
  assert.equal(canShareFile({ share: () => {}, canShare: () => false }, file), false);
  assert.equal(canShareFile({ share: () => {}, canShare: () => { throw new Error('odd'); } }, file), false);
  assert.equal(canShareFile({ share: () => {}, canShare: () => true }, null), false);
  assert.equal(await sharePicture({ share: () => {} }, file), 'unsupported', 'no canShare: not even tried');

  const shared = [];
  const phone = { canShare: ({ files }) => files[0] === file, share: async (data) => { shared.push(data); } };
  assert.equal(await sharePicture(phone, file, { title: 'Our result' }), 'shared');
  assert.deepEqual(shared, [{ files: [file], title: 'Our result' }]);

  const reject = (name) => ({ canShare: () => true, share: async () => { throw Object.assign(new Error(name), { name }); } });
  assert.equal(await sharePicture(reject('AbortError'), file), 'cancelled');
  assert.equal(await sharePicture(reject('NotAllowedError'), file), 'failed');
  assert.equal(await sharePicture(reject('DataError'), file), 'failed');
});

test('copy: only on secure pages with ClipboardItem, and a refusal is caught', async () => {
  class Item {
    constructor(data) { this.data = data; }
    static supports(type) { return type === 'image/png'; }
  }
  const written = [];
  const nav = { clipboard: { write: async (items) => { written.push(items); } } };
  const blob = { type: 'image/png' };
  assert.equal(canCopyPicture(nav, Item, false), false, 'http pages can\'t copy pictures');
  assert.equal(canCopyPicture(nav, undefined, true), false);
  assert.equal(canCopyPicture({}, Item, true), false);
  class NoPng extends Item { static supports() { return false; } }
  assert.equal(canCopyPicture(nav, NoPng, true), false);
  assert.equal(await copyPicture(nav, NoPng, blob, true), 'unsupported');
  assert.equal(await copyPicture(nav, Item, null, true), 'unsupported');

  assert.equal(await copyPicture(nav, Item, blob, true), 'copied');
  assert.deepEqual(written[0][0].data, { 'image/png': blob });

  const refuses = { clipboard: { write: async () => { throw Object.assign(new Error('no'), { name: 'NotAllowedError' }); } } };
  assert.equal(await copyPicture(refuses, Item, blob, true), 'failed');
});

test('the feature plugs in through the registry with its words and CSS', () => {
  assert.equal(shareCard.id, 'share-card');
  assert.deepEqual(shareCard.resultsWidgets.map((w) => w.id), ['share-card']);
  assert.match(shareCard.styles[0], /share-card\/share-card\.css$/);
  assert.equal(shareCard.strings.en, en);
  assert.equal(shareCard.strings.ar, ar);
});

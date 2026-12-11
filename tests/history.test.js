// Checks on the trip history (src/features/history/): trips come in the
// order they happened, the empty / one / many trip cases, old trips with
// missing data say "not recorded" (never a guess), every number IS
// tripResults(), state is never changed, the words read well in English and
// Arabic, and the screen is not open before consent.
// (The screen itself is drawn in a browser; these tests have no page, so
// they check the rules and words the screen is built from.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, addStrings, setLanguage, formatNumber } from '../src/strings.js';
import { tripResults, createTrip } from '../src/trip.js';
import { makeDemoState } from '../src/store.js';
import { featureProblems } from '../src/ui/features.js';
import coreEn from '../src/lang/en.js';
import coreAr from '../src/lang/ar.js';
import { pickScreen } from '../src/ui/routes.js';
import history from '../src/features/history/index.js';
import en from '../src/features/history/strings.en.js';
import ar from '../src/features/history/strings.ar.js';
import {
  tripDay, historyRows, finishedRows, historyStage, chartBars,
  dayText, bottlesText, sizeText, perPersonDayText, changeText, goalText,
} from '../src/features/history/history.js';

// Runs `fn` with the feature's words loaded and the app in one language.
// Only the words it added are taken away again.
function inLanguage(code, fn) {
  const added = Object.entries(history.strings).map(([lang, table]) => {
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

// A finished trip: `bottles` counted in the rubbish, `before` on the last trip.
function finishedTrip({ code, day, people = 4, days = 2, bottles, before = 40 }) {
  const trip = createTrip({ code, plan: { people, days, weather: 'normal' }, planResult: null, now: `${day}T08:00:00.000Z` });
  trip.baseline = before === null ? null : { people, days, bottles: before, sureness: 'counted' };
  trip.end = { actualPeople: people, actualDays: days, bottlesInRubbish: bottles, finishedAt: `${day}T16:00:00.000Z` };
  return trip;
}

function threeTrips() {
  return {
    version: 1,
    consent: { parentOk: true },
    pastTrips: [
      finishedTrip({ code: 'RC-AAAA', day: '2026-11-01', bottles: 24 }),
      finishedTrip({ code: 'RC-BBBB', day: '2026-11-15', bottles: 16, before: 24 }),
    ],
    trip: finishedTrip({ code: 'RC-CCCC', day: '2026-12-06', people: 5, days: 3, bottles: 6, before: 16 }),
  };
}

// --- the feature itself -----------------------------------------------------------------

test('the trip history is a valid feature with a screen, a menu row and a Result widget', () => {
  assert.deepEqual(featureProblems(history), []);
  assert.equal(history.id, 'history');
  assert.deepEqual(history.screens.map((s) => s.id), ['history']);
  assert.deepEqual(history.menuItems.map((m) => m.screen), ['history']);
  assert.deepEqual(history.resultsWidgets.map((w) => w.id), ['history-trips']);
});

test('#history shows personal trips, so it needs consent', () => {
  assert.ok(!history.screens[0].open);
  const extraIds = ['history'];
  assert.equal(pickScreen('history', { consent: true, trip: null, extraIds, openIds: [] }), 'history');
  assert.equal(pickScreen('history', { consent: false, trip: null, extraIds, openIds: [] }), 'start');
});

test('its words never clash with the core words', () => {
  for (const key of Object.keys(en)) assert.ok(!(key in coreEn), `${key} is already a core word`);
  for (const key of Object.keys(ar)) assert.ok(!(key in coreAr), `${key} is already a core word`);
});

// --- which trips, in which order ---------------------------------------------------------

test('no trips at all: one empty stage, no rows, no bars', () => {
  for (const state of [{ pastTrips: [], trip: null }, {}, null, { pastTrips: 'junk', trip: 'x' }]) {
    const rows = historyRows(state);
    assert.deepEqual(rows, []);
    assert.equal(historyStage(rows), 'empty');
    assert.deepEqual(chartBars(rows), []);
  }
});

test('a trip still going is "in progress", with no numbers yet', () => {
  const trip = createTrip({ code: 'RC-NOW2', plan: { people: 3, days: 2 }, planResult: null, now: '2026-12-10T08:00:00.000Z' });
  trip.counters.bottlesOpened = 5;
  const rows = historyRows({ pastTrips: [], trip });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].kind, 'current');
  assert.equal(rows[0].results, null, 'no half-way numbers for a trip that is not finished');
  assert.equal(rows[0].day, '2026-12-10');
  assert.equal(historyStage(rows), 'none-finished');
  assert.deepEqual(chartBars(rows), []);
});

test('trips come oldest first, in the order they happened, with the current trip last', () => {
  const rows = historyRows(threeTrips());
  assert.deepEqual(rows.map((row) => row.code), ['RC-AAAA', 'RC-BBBB', 'RC-CCCC']);
  assert.deepEqual(rows.map((row) => row.number), [1, 2, 3]);
  assert.deepEqual(rows.map((row) => row.day), ['2026-11-01', '2026-11-15', '2026-12-06']);
  assert.equal(historyStage(rows), 'many');
  assert.equal(finishedRows(rows).length, 3);
});

test('the order is the order of pastTrips, even if the phone clock was wrong', () => {
  const state = threeTrips();
  state.pastTrips[1].createdAt = '2020-01-01T08:00:00.000Z';
  state.pastTrips[1].end.finishedAt = '2020-01-01T16:00:00.000Z';
  assert.deepEqual(historyRows(state).map((row) => row.code), ['RC-AAAA', 'RC-BBBB', 'RC-CCCC']);
});

test('only one finished trip: the "come back after your next trip" stage', () => {
  const state = { pastTrips: [], trip: finishedTrip({ code: 'RC-ONE2', day: '2026-12-01', bottles: 10 }) };
  assert.equal(historyStage(historyRows(state)), 'one');
  // A finished trip in pastTrips and a new trip just started: still one.
  const next = { pastTrips: [state.trip], trip: createTrip({ code: 'RC-TWO2', plan: { people: 4, days: 1 }, planResult: null }) };
  const rows = historyRows(next);
  assert.deepEqual(rows.map((row) => row.kind), ['finished', 'current']);
  assert.equal(historyStage(rows), 'one');
});

test('example mode (?demo=1) shows its one example trip', () => {
  const demo = makeDemoState();
  const rows = historyRows(demo);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].code, 'RC-DEMO');
  assert.equal(historyStage(rows), 'one');
  assert.deepEqual(rows[0].results, tripResults(demo.trip));
});

// --- the numbers: tripResults(), nothing else ------------------------------------------

test('every row\'s numbers are exactly tripResults() of that trip', () => {
  const state = threeTrips();
  const trips = [...state.pastTrips, state.trip];
  historyRows(state).forEach((row, i) => assert.deepEqual(row.results, tripResults(trips[i])));
});

test('the words of a row are tripResults() numbers, only formatted', () => {
  inLanguage('en', () => {
    const state = threeTrips();
    const [first, second, third] = historyRows(state);
    const r1 = tripResults(state.pastTrips[0]); // 24 bottles vs 40: 40% fewer, goal not reached
    assert.equal(r1.changePct, -40);
    assert.equal(bottlesText(r1), '24 bottles');
    assert.equal(sizeText(r1), '4 people, 2 days');
    assert.equal(perPersonDayText(r1), formatNumber(r1.nowPerPersonDay, 2));
    assert.equal(changeText(first.results), '40% fewer');
    assert.equal(goalText(first.results), 'Goal of 50% fewer not reached');
    assert.equal(changeText(second.results), `${Math.abs(second.results.changePct)}% fewer`);
    // 6 bottles for 5 people x 3 days (0.4 per person per day) vs 16 last trip: 62% fewer.
    assert.equal(third.results.nowPerPersonDay, 0.4);
    assert.equal(third.results.claimHeld, true);
    assert.equal(goalText(third.results), 'Goal reached: at least 50% fewer');
    assert.equal(dayText(third), '6 Dec 2026');
  });
});

test('more bottles, or the same, says so honestly', () => {
  inLanguage('en', () => {
    const more = tripResults(finishedTrip({ code: 'RC-MMMM', day: '2026-12-01', bottles: 30, before: 20 }));
    assert.equal(changeText(more), '50% more');
    assert.equal(goalText(more), 'Goal of 50% fewer not reached');
    const same = tripResults(finishedTrip({ code: 'RC-SSSS', day: '2026-12-01', bottles: 20, before: 20 }));
    assert.equal(changeText(same), 'the same');
  });
});

test('an old trip with missing data shows "not recorded", never a guess', () => {
  inLanguage('en', () => {
    const noBefore = finishedTrip({ code: 'RC-NNNN', day: '2026-11-01', bottles: 12, before: null });
    const noCount = createTrip({ code: 'RC-XXXX', plan: {}, planResult: null, now: 'not a date' });
    noCount.counters = null;
    noCount.end = {}; // finished, but nothing was typed
    const unfinished = { code: 'RC-OLD2' }; // an old trip that was never finished
    const rows = historyRows({ pastTrips: [noBefore, noCount, unfinished, null, 'junk'], trip: null });
    assert.deepEqual(rows.map((row) => row.kind), ['finished', 'finished', 'unfinished']);

    const r = rows[0].results;
    assert.equal(changeText(r), 'not recorded');
    assert.equal(goalText(r), r.sentence, 'the Result tab\'s own words say why there is no goal check');

    const empty = rows[1].results;
    assert.equal(dayText(rows[1]), 'not recorded');
    assert.equal(bottlesText(empty), 'not recorded');
    assert.equal(sizeText(empty), 'not recorded');
    assert.equal(perPersonDayText(empty), 'not recorded');
    assert.equal(changeText(empty), 'not recorded');
    assert.equal(rows[2].results, null);

    // The bars: the before bar is missing (first trip had no last trip),
    // and the trip with no count has an empty bar, not a zero.
    const bars = chartBars(rows);
    assert.deepEqual(bars.map((bar) => [bar.kind, bar.value, bar.width]), [['trip', 1.5, 100], ['trip', null, null]]);
  });
});

test('the bars: the habit before Refill Camp first, then each finished trip, sized against the longest', () => {
  const rows = historyRows(threeTrips());
  const bars = chartBars(rows);
  assert.deepEqual(bars.map((bar) => bar.kind), ['before', 'trip', 'trip', 'trip']);
  assert.deepEqual(bars.map((bar) => bar.value), [5, 3, 2, 0.4], 'before = the first trip\'s beforePerPersonDay; then nowPerPersonDay');
  assert.equal(bars[0].value, rows[0].results.beforePerPersonDay);
  assert.deepEqual(bars.map((bar) => bar.width), [100, 60, 40, 8]);
  const zero = chartBars(historyRows({ pastTrips: [], trip: finishedTrip({ code: 'RC-ZZZZ', day: '2026-12-01', bottles: 0, before: 0 }) }));
  assert.deepEqual(zero.map((bar) => bar.width), [0, 0], 'no dividing by zero');
});

test('the history never changes the state it reads', () => {
  const state = threeTrips();
  const before = JSON.stringify(state);
  const rows = historyRows(state);
  chartBars(rows);
  inLanguage('en', () => rows.forEach((row) => row.results && [bottlesText, sizeText, perPersonDayText, changeText, goalText].forEach((fn) => fn(row.results))));
  assert.equal(JSON.stringify(state), before);
});

test('tripDay: the day it finished, or else the day it started', () => {
  assert.equal(tripDay({ createdAt: '2026-12-01T08:00:00', end: { finishedAt: '2026-12-03T08:00:00' } }), '2026-12-03');
  assert.equal(tripDay({ createdAt: '2026-12-01T08:00:00', end: {} }), '2026-12-01');
  assert.equal(tripDay({}), '');
});

// --- the Result widget --------------------------------------------------------------------

test('the Result widget only shows with two or more finished trips', () => {
  const widget = history.resultsWidgets[0];
  const one = { state: { pastTrips: [], trip: finishedTrip({ code: 'RC-ONE2', day: '2026-12-01', bottles: 10 }) } };
  assert.equal(widget.render(one), null);
  assert.equal(widget.render({ state: {} }), null);
  // Two or more would draw on the page, which these tests don't have.
  assert.equal(finishedRows(historyRows(threeTrips())).length, 3);
});

// --- words in English and Arabic ----------------------------------------------------------

const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

test('every English word has Arabic, with the same {placeholders}, and no English in the Arabic', () => {
  for (const [key, text] of Object.entries(en)) {
    assert.ok(key in ar, `no Arabic for ${key}`);
    if (!/\.(one|two)$/.test(key)) assert.equal(holes(ar[key]), holes(text), key);
  }
  for (const key of Object.keys(ar)) {
    assert.ok(key in en || key.replace(/\.(zero|two|few|many)$/, '.other') in en, `Arabic with no English: ${key}`);
  }
  for (const [key, text] of Object.entries(ar)) {
    const latin = text.replace(/\{\w+\}/g, '').replace(/Refill\s+Camp/g, '').match(/[A-Za-z]+/g);
    assert.equal(latin, null, `${key} has English: ${latin}`);
    assert.doesNotMatch(text, /زجاجة|عبوة كبيرة|ادعاء|سلة النفايات|"/, `${key} uses a word that is not in the glossary`);
  }
});

test('the rows read well in Arabic too: no NaN, no undefined, no missing keys', () => {
  inLanguage('ar', () => {
    const rows = historyRows(threeTrips());
    for (const row of rows) {
      const r = row.results;
      for (const text of [dayText(row), bottlesText(r), sizeText(r), perPersonDayText(r), changeText(r), goalText(r)]) {
        assert.doesNotMatch(text, /NaN|undefined|history\.|result\./, text);
      }
    }
    assert.equal(changeText(rows[0].results), 'أقل بنسبة 40%');
    assert.equal(sizeText(rows[2].results), '5 أشخاص، 3 أيام');
  });
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newTripCode, createTrip, tripResults, toShareText, toCsvRow, csvCell,
  localDate, CSV_HEADER, CSV_COLUMNS, CODE_ALPHABET,
} from '../src/trip.js';
import { planWater } from '../src/plan.js';
import { APP_VERSION } from '../src/constants.js';

// A finished trip: 4 people, 2 days. Last trip 36 bottles for 4 people x 2 days.
function makeTrip({ baseline, counters, end } = {}) {
  const plan = { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };
  const trip = createTrip({ code: 'RC-4F7K', plan, planResult: planWater(plan), now: '2026-12-12T08:00:00.000Z' });
  trip.baseline = baseline === undefined ? { people: 4, days: 2, bottles: 36, sureness: 'good-guess' } : baseline;
  trip.counters = counters ?? { bottlesOpened: 10, jugFills: 30 };
  trip.end = end === undefined
    ? { actualPeople: 4, actualDays: 2, bottlesInRubbish: 8, jugsUsed: 3, refilledDuringTrip: false, refillPlace: '', useAgain: 'yes', annoying: '', other: '', finishedAt: '2026-12-13T10:00:00.000Z' }
    : end;
  return trip;
}

// Walks through every value and fails on NaN or Infinity.
function assertNoBadNumbers(obj) {
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'number') assert.ok(Number.isFinite(value), `${key} is ${value}`);
  }
}

function assertNoBadText(text) {
  assert.doesNotMatch(text, /NaN|Infinity|undefined|null/);
}

// --- newTripCode ---------------------------------------------------------

test('newTripCode uses the injected random function', () => {
  assert.equal(newTripCode(() => 0), 'RC-AAAA');
  assert.equal(newTripCode(() => 0.999999), 'RC-9999');
  const seq = [0, 0.5, 0.25, 0.75];
  let i = 0;
  const code = newTripCode(() => seq[i++]);
  assert.equal(code, `RC-${CODE_ALPHABET[0]}${CODE_ALPHABET[16]}${CODE_ALPHABET[8]}${CODE_ALPHABET[24]}`);
});

test('newTripCode stays safe if the random function misbehaves', () => {
  assert.equal(newTripCode(() => 1), 'RC-9999');
  assert.equal(newTripCode(() => -0.5), 'RC-AAAA');
  assert.equal(newTripCode(() => NaN), 'RC-AAAA');
});

test('newTripCode never uses the confusing characters 0, O, 1 or I', () => {
  for (let n = 0; n < 200; n += 1) {
    const code = newTripCode();
    assert.match(code, /^RC-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/);
  }
});

// --- tripResults -----------------------------------------------------------

test('results use the rubbish count when it is there', () => {
  const r = tripResults(makeTrip());
  assert.equal(r.countSource, 'rubbish');
  assert.equal(r.bottlesCounted, 8);
  assert.equal(r.beforePerPersonDay, 4.5); // 36 / (4 x 2)
  assert.equal(r.nowPerPersonDay, 1); // 8 / (4 x 2)
  assert.equal(r.changePct, -77); // -77.8 rounded toward zero
  assert.equal(r.bottlesAvoided, 28); // 36 expected - 8 real
  assert.equal(r.claimHeld, true);
  assert.equal(r.aedSavedEstimate, 19.16); // 28 x (0.99 - 11.55 x 0.5 / 18.9)
  assert.match(r.sentence, /claim held/);
});

test('results fall back to the counter when the rubbish count is missing', () => {
  for (const missing of [null, undefined, '', NaN, -3, 2.5, 'eight']) {
    const trip = makeTrip();
    trip.end.bottlesInRubbish = missing;
    const r = tripResults(trip);
    assert.equal(r.countSource, 'counter', `for ${String(missing)}`);
    assert.equal(r.bottlesCounted, 10);
    assert.equal(r.nowPerPersonDay, 1.25);
  }
});

test('a rubbish count of 0 is a real count, not missing', () => {
  const trip = makeTrip();
  trip.end.bottlesInRubbish = 0;
  const r = tripResults(trip);
  assert.equal(r.countSource, 'rubbish');
  assert.equal(r.nowPerPersonDay, 0);
  assert.equal(r.changePct, -100);
  assert.equal(r.claimHeld, true);
});

test('results before the trip ends use the counter', () => {
  const r = tripResults(makeTrip({ end: null }));
  assert.equal(r.countSource, 'counter');
  assert.equal(r.bottlesCounted, 10);
});

test('claimHeld is false when the cut is less than 50%', () => {
  const trip = makeTrip();
  trip.end.bottlesInRubbish = 20; // 2.5 vs 4.5 per person per day = 44% fewer
  const r = tripResults(trip);
  assert.equal(r.claimHeld, false);
  assert.equal(r.changePct, -44);
  assert.match(r.sentence, /did not hold/);
  assert.match(r.sentence, /44% fewer/);
});

test('claimHeld is false, with an honest sentence, when bottles went up or stayed the same', () => {
  const more = makeTrip();
  more.end.bottlesInRubbish = 45;
  const rMore = tripResults(more);
  assert.equal(rMore.claimHeld, false);
  assert.equal(rMore.changePct, 25);
  assert.equal(rMore.bottlesAvoided, -9);
  assert.ok(rMore.aedSavedEstimate < 0);
  assert.match(rMore.sentence, /25% more/);

  const same = makeTrip();
  same.end.bottlesInRubbish = 36;
  const rSame = tripResults(same);
  assert.equal(rSame.claimHeld, false);
  assert.equal(rSame.changePct, 0);
  assert.equal(rSame.bottlesAvoided, 0);
  assert.match(rSame.sentence, /same number/);
});

test('exactly 50% fewer counts as the claim holding, even with awkward fractions', () => {
  const half = makeTrip();
  half.end.bottlesInRubbish = 18; // exactly half of 36
  assert.equal(tripResults(half).claimHeld, true);
  assert.equal(tripResults(half).changePct, -50);

  // Thirds: last trip 7 bottles / (3 x 1); this trip 7 / (6 x 1) = exactly half.
  const thirds = makeTrip({ baseline: { people: 3, days: 1, bottles: 7, sureness: 'counted' } });
  thirds.plan.people = 6;
  thirds.plan.days = 1;
  thirds.end.actualPeople = 6;
  thirds.end.actualDays = 1;
  thirds.end.bottlesInRubbish = 7;
  const r = tripResults(thirds);
  assert.equal(r.claimHeld, true);
  assert.equal(r.changePct, -50);

  // One bottle more is just over half, so the claim does not hold.
  thirds.end.bottlesInRubbish = 8;
  const r2 = tripResults(thirds);
  assert.equal(r2.claimHeld, false);
  assert.equal(r2.changePct, -42);
});

test('claimHeld is null when the last trip had 0 bottles, and nothing becomes Infinity', () => {
  const trip = makeTrip({ baseline: { people: 4, days: 2, bottles: 0, sureness: 'counted' } });
  const r = tripResults(trip);
  assert.equal(r.claimHeld, null);
  assert.equal(r.changePct, null);
  assert.equal(r.beforePerPersonDay, 0);
  assert.equal(r.bottlesAvoided, -8);
  assertNoBadNumbers(r);
  assert.match(r.sentence, /no small plastic bottles/);

  trip.end.bottlesInRubbish = 0;
  const r0 = tripResults(trip);
  assert.equal(r0.claimHeld, null);
  assert.equal(r0.changePct, null);
  assert.equal(r0.bottlesAvoided, 0);
  assertNoBadNumbers(r0);
});

test('claimHeld is null when the last trip is missing or broken', () => {
  for (const baseline of [null, {}, { people: 0, days: 2, bottles: 10 }, { people: 4, days: 0, bottles: 10 }, { people: 4, days: 2 }, { people: '4', days: 2, bottles: 10 }]) {
    const r = tripResults(makeTrip({ baseline }));
    assert.equal(r.claimHeld, null);
    assert.equal(r.beforePerPersonDay, null);
    assert.equal(r.changePct, null);
    assert.equal(r.bottlesAvoided, null);
    assert.equal(r.aedSavedEstimate, null);
    assertNoBadNumbers(r);
    assert.match(r.sentence, /last-trip numbers are missing/);
  }
});

test('missing counts give nulls, never NaN or Infinity', () => {
  const trip = makeTrip({ counters: {}, end: {} });
  const r = tripResults(trip);
  assert.equal(r.countSource, null);
  assert.equal(r.nowPerPersonDay, null);
  assert.equal(r.claimHeld, null);
  assertNoBadNumbers(r);
  assert.match(r.sentence, /count is missing/);

  // People or days of 0 on this trip must not divide by zero.
  const zero = makeTrip();
  zero.plan.people = 0;
  zero.end.actualPeople = 0;
  const rz = tripResults(zero);
  assert.equal(rz.nowPerPersonDay, null);
  assertNoBadNumbers(rz);

  // A completely empty trip still works.
  for (const empty of [{}, null, undefined]) {
    const re = tripResults(empty);
    assertNoBadNumbers(re);
    assert.equal(re.claimHeld, null);
  }
});

test('results use the people and days that really came, not the plan', () => {
  // Planned 4 people for 2 days, but only stayed 1 day. 8 bottles in 4 x 1
  // person-days is 2 per person per day, not 1.
  const trip = makeTrip();
  trip.end.actualDays = 1;
  const r = tripResults(trip);
  assert.equal(r.nowPeople, 4);
  assert.equal(r.nowDays, 1);
  assert.equal(r.usedActual, true);
  assert.equal(r.nowPerPersonDay, 2);
  assert.equal(r.changePct, -55); // 2 vs 4.5 per person per day
  assert.equal(r.bottlesAvoided, 10); // old habit 4.5 x 4 x 1 = 18, minus 8
  assert.equal(r.claimHeld, true);
});

test('a family that planned 2 days but stayed 1 does not falsely pass the claim', () => {
  // 12 bottles. Divided by the PLANNED 4 x 2 it would be 1.5 per person per
  // day (67% fewer, a pass). Divided by the real 4 x 1 it is 3 (33% fewer).
  const trip = makeTrip();
  trip.end.bottlesInRubbish = 12;
  trip.end.actualDays = 1;
  const r = tripResults(trip);
  assert.equal(r.nowPerPersonDay, 3);
  assert.equal(r.changePct, -33);
  assert.equal(r.claimHeld, false);
  assert.match(r.sentence, /did not hold/);

  // The same trip with the old maths (no actual days) would have passed.
  delete trip.end.actualDays;
  assert.equal(tripResults(trip).claimHeld, true);
});

test('fewer people than planned also changes the per-person numbers', () => {
  const trip = makeTrip();
  trip.end.actualPeople = 2;
  const r = tripResults(trip);
  assert.equal(r.nowPeople, 2);
  assert.equal(r.nowDays, 2);
  assert.equal(r.nowPerPersonDay, 2); // 8 / (2 x 2)
  assert.equal(r.bottlesAvoided, 10); // 4.5 x 2 x 2 = 18, minus 8
});

test('missing or broken actual numbers fall back to the plan', () => {
  for (const bad of [undefined, null, 0, -1, 2.5, '1', NaN]) {
    const trip = makeTrip();
    trip.end.actualPeople = bad;
    trip.end.actualDays = bad;
    const r = tripResults(trip);
    assert.equal(r.nowPeople, 4, `people for ${String(bad)}`);
    assert.equal(r.nowDays, 2, `days for ${String(bad)}`);
    assert.equal(r.usedActual, false);
    assert.equal(r.nowPerPersonDay, 1);
    assertNoBadNumbers(r);
  }
});

// --- share text ------------------------------------------------------------

test('share text has the code and numbers, and no NaN, undefined or null', () => {
  const trip = makeTrip();
  trip.end.annoying = 'The  minus\nbutton';
  const text = toShareText(trip, tripResults(trip));
  assert.match(text, /RC-4F7K/);
  assert.match(text, /4\.5/);
  assert.match(text, /The minus button/); // new lines and double spaces cleaned
  assertNoBadText(text);

  for (const t of [makeTrip({ baseline: null, counters: {}, end: {} }), {}, makeTrip({ baseline: { people: 4, days: 2, bottles: 0 } })]) {
    assertNoBadText(toShareText(t, tripResults(t)));
  }
});

test('share text uses the actual people and days, and says what was planned', () => {
  const same = toShareText(makeTrip());
  assert.match(same, /This trip: 4 people, 2 days/);
  assert.doesNotMatch(same, /Planned:/);
  assert.match(same, new RegExp(`App version: ${APP_VERSION.replace(/\./g, '\\.')}`));

  const trip = makeTrip();
  trip.end.actualDays = 1;
  const text = toShareText(trip);
  assert.match(text, /This trip: 4 people, 1 days/);
  assert.match(text, /Planned: 4 people, 2 days/);
  assertNoBadText(text);
});

test('share text shows the refill place only when they did refill', () => {
  const trip = makeTrip();
  trip.end.refilledDuringTrip = true;
  trip.end.refillPlace = 'Liwa petrol station';
  assert.match(toShareText(trip), /Yes \(Liwa petrol station\)/);
  trip.end.refilledDuringTrip = false;
  assert.doesNotMatch(toShareText(trip), /Liwa petrol station/);
});

// --- CSV -------------------------------------------------------------------

// A small, strict CSV line reader used only by the tests.
function parseCsvLine(line) {
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i += 1; } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { cells.push(cell); cell = ''; } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

test('CSV header has the 27 columns from the spec, in order', () => {
  assert.equal(CSV_HEADER, 'trip_code,group,test_date,people,days,actual_people,actual_days,weather,planned_litres,planned_jugs,baseline_people,baseline_days,baseline_bottles,baseline_sureness,bottles_opened_counter,jug_fills_counter,bottles_in_rubbish,jugs_used,refilled_during_trip,count_source,before_per_person_day,now_per_person_day,change_pct,bottles_avoided,claim_held,use_again,app_version');
  assert.equal(CSV_COLUMNS.length, 27);
});

test('toCsvRow gives one value per column, in the right order', () => {
  const trip = makeTrip();
  const row = toCsvRow(trip, tripResults(trip));
  const cells = parseCsvLine(row);
  assert.equal(cells.length, CSV_COLUMNS.length);
  const byName = Object.fromEntries(CSV_COLUMNS.map((c, i) => [c, cells[i]]));
  assert.equal(byName.trip_code, 'RC-4F7K');
  assert.equal(byName.group, 'app');
  assert.equal(byName.test_date, '2026-12-13');
  assert.equal(byName.planned_litres, '70.4');
  assert.equal(byName.planned_jugs, '4');
  assert.equal(byName.bottles_in_rubbish, '8');
  assert.equal(byName.refilled_during_trip, 'no');
  assert.equal(byName.count_source, 'rubbish');
  assert.equal(byName.change_pct, '-77');
  assert.equal(byName.claim_held, 'yes');
  assert.equal(byName.use_again, 'yes');
  assert.equal(byName.people, '4');
  assert.equal(byName.actual_people, '4');
  assert.equal(byName.actual_days, '2');
  assert.equal(byName.app_version, APP_VERSION);
  assert.doesNotMatch(row, /\n/);
});

test('toCsvRow keeps the planned and the actual people and days apart', () => {
  const trip = makeTrip();
  trip.end.actualPeople = 3;
  trip.end.actualDays = 1;
  const cells = parseCsvLine(toCsvRow(trip, tripResults(trip)));
  const byName = Object.fromEntries(CSV_COLUMNS.map((c, i) => [c, cells[i]]));
  assert.equal(byName.people, '4'); // the plan
  assert.equal(byName.days, '2');
  assert.equal(byName.actual_people, '3'); // what really happened
  assert.equal(byName.actual_days, '1');
  assert.equal(byName.now_per_person_day, '2.67'); // 8 / (3 x 1)

  // An older trip saved before these questions existed: the cells stay empty.
  const old = makeTrip();
  delete old.end.actualPeople;
  delete old.end.actualDays;
  const oldCells = parseCsvLine(toCsvRow(old, tripResults(old)));
  assert.equal(oldCells[CSV_COLUMNS.indexOf('actual_people')], '');
  assert.equal(oldCells[CSV_COLUMNS.indexOf('actual_days')], '');
});

test('toCsvRow keeps 27 columns when values are missing or contain commas and quotes', () => {
  const empty = toCsvRow({}, tripResults({}));
  assert.equal(parseCsvLine(empty).length, 27);
  assertNoBadText(empty);

  const trip = makeTrip({ baseline: null });
  trip.code = 'RC-"A,B"';
  trip.plan.weather = 'hot,\nvery';
  const row = toCsvRow(trip, tripResults(trip));
  const cells = parseCsvLine(row);
  assert.equal(cells.length, 27);
  assert.equal(cells[0], 'RC-"A,B"');
  assert.equal(cells[CSV_COLUMNS.indexOf('weather')], 'hot,\nvery');
  assert.equal(cells[CSV_COLUMNS.indexOf('claim_held')], '');
});

test('csvCell escapes commas, quotes and new lines and blocks formulas', () => {
  assert.equal(csvCell('plain'), 'plain');
  assert.equal(csvCell('a,b'), '"a,b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell('two\nlines'), '"two\nlines"');
  assert.equal(csvCell('=SUM(A1)'), "'=SUM(A1)");
  assert.equal(csvCell(-66), '-66'); // a real number stays a number
  assert.equal(csvCell(null), '');
  assert.equal(csvCell(undefined), '');
  assert.equal(csvCell(NaN), '');
  assert.equal(csvCell(Infinity), '');
  assert.equal(csvCell(true), 'yes');
  assert.equal(csvCell(false), 'no');
  assert.equal(csvCell(0), '0');
});

test('localDate uses the phone time zone and handles bad dates', () => {
  const d = new Date(2026, 11, 13, 12, 0, 0); // 13 Dec 2026, noon, local time
  assert.equal(localDate(d.toISOString()), '2026-12-13');
  assert.equal(localDate('not a date'), '');
  assert.equal(localDate(undefined), '');
});

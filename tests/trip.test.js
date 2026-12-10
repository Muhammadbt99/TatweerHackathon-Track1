import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newTripCode, createTrip, tripResults, toShareText, toCsvRow, csvCell,
  localDate, CSV_HEADER, CSV_COLUMNS, CODE_ALPHABET,
  CAMP_REGIONS, campRegionOrNull, tapCounter, todayCount,
} from '../src/trip.js';
import { planWater } from '../src/plan.js';
import { APP_VERSION, LIMITS } from '../src/constants.js';
import en from '../src/lang/en.js';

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
  assert.match(r.sentence, /Goal reached/);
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
  assert.match(r.sentence, /goal is at least 50%/);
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
  assert.match(rSame.sentence, /The same per person per day/);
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
  assert.match(r.sentence, /no small water bottles/);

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
    assert.match(r.sentence, /don't know your last trip/);
  }
});

test('missing counts give nulls, never NaN or Infinity', () => {
  const trip = makeTrip({ counters: {}, end: {} });
  const r = tripResults(trip);
  assert.equal(r.countSource, null);
  assert.equal(r.nowPerPersonDay, null);
  assert.equal(r.claimHeld, null);
  assertNoBadNumbers(r);
  assert.match(r.sentence, /need this trip's bottle count/);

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
  assert.match(r.sentence, /goal is at least 50%/);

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

test('CSV header has the 34 columns from the spec, in order', () => {
  assert.equal(CSV_HEADER, 'trip_code,group,test_date,people,days,actual_people,actual_days,weather,planned_litres,planned_jugs,baseline_people,baseline_days,baseline_bottles,baseline_sureness,bottles_opened_counter,jug_fills_counter,bottles_in_rubbish,jugs_used,refilled_during_trip,count_source,before_per_person_day,now_per_person_day,change_pct,bottles_avoided,claim_held,use_again,app_version,camp_region,baseline_other_drinks,other_drinks_in_rubbish,litter_bags,litter_food_packs,litter_charcoal_wood,litter_other');
  assert.equal(CSV_COLUMNS.length, 34);
  // New columns always come after the old ones, so older rows keep their order.
  assert.deepEqual(CSV_COLUMNS.slice(26, 30), ['app_version', 'camp_region', 'baseline_other_drinks', 'other_drinks_in_rubbish']);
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

test('toCsvRow keeps 34 columns when values are missing or contain commas and quotes', () => {
  const empty = toCsvRow({}, tripResults({}));
  assert.equal(parseCsvLine(empty).length, 34);
  assertNoBadText(empty);

  const trip = makeTrip({ baseline: null });
  trip.code = 'RC-"A,B"';
  trip.plan.weather = 'hot,\nvery';
  const row = toCsvRow(trip, tripResults(trip));
  const cells = parseCsvLine(row);
  assert.equal(cells.length, 34);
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

// --- extra info: where they camp and other drinks (not part of the claim) -------

// The same trip with the three new answers filled in.
function withExtraInfo(trip) {
  trip.baseline.campRegion = 'liwa';
  trip.baseline.otherDrinks = 14;
  trip.end.otherDrinksInRubbish = 12;
  return trip;
}

const cellsByName = (row) => {
  const cells = parseCsvLine(row);
  return Object.fromEntries(CSV_COLUMNS.map((c, i) => [c, cells[i]]));
};

test('every camp region answer has words', () => {
  assert.deepEqual(CAMP_REGIONS, ['liwa', 'dhafra', 'other-emirate', 'none']);
  for (const value of CAMP_REGIONS) assert.ok(`region.${value}` in en, `missing region.${value}`);
});

test('campRegionOrNull only lets the four known answers through', () => {
  for (const value of CAMP_REGIONS) assert.equal(campRegionOrNull(value), value);
  for (const bad of [undefined, null, '', 'mars', 'Liwa', 3]) assert.equal(campRegionOrNull(bad), null);
});

test('the new answers never change the results (the claim uses water bottles only)', () => {
  const plain = tripResults(makeTrip());
  const extra = tripResults(withExtraInfo(makeTrip()));
  assert.deepEqual(extra, plain);
  // Even a huge number of juice cans changes nothing.
  const cans = withExtraInfo(makeTrip());
  cans.end.otherDrinksInRubbish = 900;
  assert.deepEqual(tripResults(cans), plain);
});

test('toCsvRow writes the new answers in the last 3 columns', () => {
  const byName = cellsByName(toCsvRow(withExtraInfo(makeTrip())));
  assert.equal(byName.camp_region, 'liwa');
  assert.equal(byName.baseline_other_drinks, '14');
  assert.equal(byName.other_drinks_in_rubbish, '12');
  // 0 is a real answer, not "missing".
  const zero = withExtraInfo(makeTrip());
  zero.baseline.otherDrinks = 0;
  zero.end.otherDrinksInRubbish = 0;
  const zeroCells = cellsByName(toCsvRow(zero));
  assert.equal(zeroCells.baseline_other_drinks, '0');
  assert.equal(zeroCells.other_drinks_in_rubbish, '0');
});

test('an older trip without the new answers still gives a full row with empty cells', () => {
  const old = makeTrip(); // saved before these questions existed
  const row = toCsvRow(old);
  assert.equal(parseCsvLine(row).length, 34);
  const byName = cellsByName(row);
  assert.equal(byName.camp_region, '');
  assert.equal(byName.baseline_other_drinks, '');
  assert.equal(byName.other_drinks_in_rubbish, '');
  assert.equal(byName.app_version, APP_VERSION); // the old columns did not move
  assert.equal(byName.claim_held, 'yes');
});

test('broken new answers become empty cells, not junk', () => {
  const trip = makeTrip();
  trip.baseline.campRegion = '=HYPERLINK("x")';
  trip.baseline.otherDrinks = -4;
  trip.end.otherDrinksInRubbish = '7';
  const byName = cellsByName(toCsvRow(trip));
  assert.equal(byName.camp_region, '');
  assert.equal(byName.baseline_other_drinks, '');
  assert.equal(byName.other_drinks_in_rubbish, '');
});

test('share text has the new answers, marked as extra info', () => {
  const text = toShareText(withExtraInfo(makeTrip()));
  assert.match(text, /Where do you usually camp\? Liwa \/ Tal Moreeb/);
  assert.match(text, /Rubbish \(only small water bottles count for the goal\): Juice and soda 12/);
  assertNoBadText(text);
});

test('share text without the new answers says "not entered"', () => {
  const text = toShareText(makeTrip());
  assert.match(text, /Where do you usually camp\? not entered/);
  assert.doesNotMatch(text, /Rubbish \(/);
  assertNoBadText(text);
  assertNoBadText(toShareText({}));
});

// --- the counters on the trip ---------------------------------------------------

test('tapCounter adds and undoes taps, and keeps a count for each day', () => {
  const trip = makeTrip({ counters: { bottlesOpened: 0, jugFills: 0 } });
  assert.equal(tapCounter(trip, 'jugFills', 1, '2026-12-12'), 1);
  tapCounter(trip, 'jugFills', 1, '2026-12-12');
  tapCounter(trip, 'jugFills', 1, '2026-12-13');
  tapCounter(trip, 'bottlesOpened', 1, '2026-12-13');
  assert.deepEqual(trip.counters, { bottlesOpened: 1, jugFills: 3 });
  assert.equal(todayCount(trip, 'jugFills', '2026-12-12'), 2);
  assert.equal(todayCount(trip, 'jugFills', '2026-12-13'), 1);
  assert.equal(todayCount(trip, 'bottlesOpened', '2026-12-13'), 1);
  assert.equal(todayCount(trip, 'bottlesOpened', '2026-12-12'), 0);

  // Undo takes one off the total and off today.
  assert.equal(tapCounter(trip, 'jugFills', -1, '2026-12-13'), 2);
  assert.equal(todayCount(trip, 'jugFills', '2026-12-13'), 0);
  assert.equal(todayCount(trip, 'jugFills', '2026-12-12'), 2); // other days stay
});

test('tapCounter never goes below 0 or above the limit', () => {
  const trip = makeTrip({ counters: { bottlesOpened: 0, jugFills: LIMITS.bottles.max } });
  assert.equal(tapCounter(trip, 'bottlesOpened', -1, '2026-12-12'), 0);
  assert.equal(todayCount(trip, 'bottlesOpened', '2026-12-12'), 0);
  assert.equal(tapCounter(trip, 'jugFills', 1, '2026-12-12'), LIMITS.bottles.max);
  assert.equal(todayCount(trip, 'jugFills', '2026-12-12'), 0); // nothing changed
});

test('undo of a tap from an earlier day still fixes the total, and today stays 0', () => {
  const trip = makeTrip({ counters: { bottlesOpened: 0, jugFills: 0 } });
  tapCounter(trip, 'bottlesOpened', 1, '2026-12-12');
  tapCounter(trip, 'bottlesOpened', -1, '2026-12-13');
  assert.equal(trip.counters.bottlesOpened, 0);
  assert.equal(todayCount(trip, 'bottlesOpened', '2026-12-13'), 0);
});

test('old trips without counterDays (or counters) still count', () => {
  const trip = makeTrip({ counters: { bottlesOpened: 9, jugFills: 41 } });
  assert.equal(trip.counterDays, undefined);
  assert.equal(todayCount(trip, 'jugFills', '2026-12-13'), 0);
  assert.equal(tapCounter(trip, 'jugFills', 1, '2026-12-13'), 42);
  assert.equal(todayCount(trip, 'jugFills', '2026-12-13'), 1);

  const bare = {};
  assert.equal(tapCounter(bare, 'bottlesOpened', 1, '2026-12-13'), 1);
  assert.deepEqual(bare.counters, { bottlesOpened: 1 });
  assert.equal(todayCount({}, 'bottlesOpened', '2026-12-13'), 0);
  assert.equal(todayCount(null, 'bottlesOpened', '2026-12-13'), 0);
});

test('a bad day still counts the tap, and today never shows more than the total', () => {
  const trip = makeTrip({ counters: { bottlesOpened: 2, jugFills: 0 } });
  assert.equal(tapCounter(trip, 'bottlesOpened', 1, 'not a day'), 3);
  assert.equal(trip.counterDays, undefined);
  // Something else lowered the total: "today" is capped at the total.
  trip.counterDays = { '2026-12-13': { bottlesOpened: 8 } };
  assert.equal(todayCount(trip, 'bottlesOpened', '2026-12-13'), 3);
});

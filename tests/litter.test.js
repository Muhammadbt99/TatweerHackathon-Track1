// Checks on counting rubbish: the sums, the spreadsheet rows, and that a
// trip saved by version 1.3.0 still loads and finishes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  LITTER_KINDS, tripLitter, litterTotal, sharePct, litterParts,
  SPOT_PLACES, newCountId, createSpotCount, SPOT_CSV_COLUMNS, SPOT_CSV_HEADER, spotCsvRow,
} from '../src/litter.js';
import { tripResults, toCsvRow, toShareText, CSV_COLUMNS } from '../src/trip.js';
import { loadState, makeDemoState, STORAGE_KEY } from '../src/store.js';
import { APP_VERSION } from '../src/constants.js';

const COUNTS = { waterBottles: 8, juiceSoda: 12, bags: 6, foodPacks: 10, charcoalWood: 3, other: 2 };
const cellsOf = (row) => row.split(',');

// --- the sums --------------------------------------------------------------------

test('the total and the shares add up', () => {
  assert.equal(litterTotal(COUNTS), 41);
  const parts = litterParts(COUNTS);
  assert.deepEqual(parts.map((p) => p.kind), ['juiceSoda', 'foodPacks', 'waterBottles', 'bags', 'charcoalWood', 'other']);
  assert.equal(parts[0].pct, 29);
  assert.equal(parts.reduce((sum, p) => sum + p.count, 0), 41);
});

test('no rubbish, or nothing counted: no percentages, never NaN', () => {
  assert.equal(sharePct(0, 0), null);
  assert.equal(sharePct(5, NaN), null);
  assert.equal(sharePct(null, 10), null);
  assert.equal(sharePct(1, 4), 25);
  assert.deepEqual(litterParts({}), []);
  assert.deepEqual(litterParts(null), []);
  assert.equal(litterTotal({ waterBottles: -3, bags: 1.5, other: 'x' }), 0);
});

test('a trip\'s rubbish: not counted (null) is kept apart from counted zero', () => {
  const counts = tripLitter({ bottlesInRubbish: 0, otherDrinksInRubbish: null, litter: { bags: 2 } });
  assert.deepEqual(counts, { waterBottles: 0, juiceSoda: null, bags: 2, foodPacks: null, charcoalWood: null, other: null });
  assert.deepEqual(Object.keys(tripLitter(null)), LITTER_KINDS);
});

test('only small water bottles change the 50% result; other rubbish never does', () => {
  const { trip } = makeDemoState();
  const more = { ...trip, end: { ...trip.end, otherDrinksInRubbish: 500, litter: { bags: 500, foodPacks: 500, charcoalWood: 500, other: 500 } } };
  assert.deepEqual(tripResults(more), tripResults(trip));
});

// --- the trip spreadsheet row -------------------------------------------------------

test('the trip row ends with the four new rubbish columns', () => {
  assert.equal(CSV_COLUMNS.length, 34);
  assert.deepEqual(CSV_COLUMNS.slice(-4), ['litter_bags', 'litter_food_packs', 'litter_charcoal_wood', 'litter_other']);
  const { trip } = makeDemoState();
  assert.deepEqual(cellsOf(toCsvRow(trip)).slice(-4), ['6', '10', '3', '2']);
});

test('the message to the team lists the rubbish', () => {
  const { trip } = makeDemoState();
  const text = toShareText(trip);
  assert.match(text, /Juice and soda 12, Bags 6, Food packs 10, Charcoal and wood 3, Other 2/);
  assert.doesNotMatch(text, /undefined|NaN|null/);
});

// --- trips from version 1.3.0 ----------------------------------------------------------

// What version 1.3.0 saved on a phone in the middle of a trip.
const OLD_TRIP = {
  code: 'RC-7K3M', createdAt: '2026-12-11T08:00:00.000Z',
  plan: { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 },
  planResult: { totalLitres: 70.4, jugs: 4, jugLitres: 18.9, smallBottlesEquivalent: 48 },
  baseline: { people: 4, days: 2, bottles: 36, sureness: 'good-guess', campRegion: 'liwa', otherDrinks: 14 },
  counters: { bottlesOpened: 9, jugFills: 41 },
  counterDays: { '2026-12-11': { bottlesOpened: 9, jugFills: 41 } },
  end: null,
};
const OLD_END = {
  actualPeople: 4, actualDays: 2, bottlesInRubbish: 8, otherDrinksInRubbish: 12, jugsUsed: 3,
  refilledDuringTrip: true, refillPlace: 'shop, Madinat Zayed', useAgain: 'yes',
  annoying: 'Nothing', other: 'Fun', finishedAt: '2026-12-13T10:00:00.000Z',
};
function phoneWith(trip) {
  const saved = { version: 1, consent: { parentOk: true, understood: true }, trip, pastTrips: [] };
  return { getItem: (key) => (key === STORAGE_KEY ? JSON.stringify(saved) : null), setItem() {}, removeItem() {} };
}

test('a 1.3.0 trip in progress loads, and can be finished with the new rubbish count', () => {
  const { trip, consent } = loadState(phoneWith(OLD_TRIP));
  assert.equal(consent.parentOk, true);
  assert.deepEqual(trip, OLD_TRIP);
  trip.end = { ...OLD_END, litter: { bags: 1, foodPacks: 2, charcoalWood: 0, other: null } };
  const r = tripResults(trip);
  assert.equal(r.claimHeld, true);
  assert.equal(r.bottlesAvoided, 28);
  const cells = cellsOf(toCsvRow(trip));
  assert.deepEqual(cells.slice(-4), ['1', '2', '0', '']);
  assert.equal(cells[CSV_COLUMNS.indexOf('baseline_other_drinks')], '14');
});

test('a finished 1.3.0 trip still shows its result; the new columns are blank', () => {
  const { trip } = loadState(phoneWith({ ...OLD_TRIP, end: OLD_END }));
  const r = tripResults(trip);
  assert.equal(r.claimHeld, true);
  assert.equal(litterTotal(tripLitter(trip.end)), 20);
  const cells = cellsOf(toCsvRow(trip));
  assert.equal(cells.length, 34);
  assert.deepEqual(cells.slice(-5), ['12', '', '', '', '']);
  const text = toShareText(trip);
  assert.match(text, /Comment: Nothing/);
  assert.match(text, /Comment: Fun/);
  assert.doesNotMatch(text, /undefined|NaN|null/);
});

test('a last trip nobody remembers: no percentage, blank cells', () => {
  const trip = { ...OLD_TRIP, end: OLD_END, baseline: { people: null, days: null, bottles: null, sureness: 'forgot', campRegion: 'liwa', otherDrinks: null } };
  const r = tripResults(trip);
  assert.equal(r.changePct, null);
  assert.equal(r.claimHeld, null);
  assert.doesNotMatch(toShareText(trip), /undefined|NaN|null|sureness\./);
  const cells = cellsOf(toCsvRow(trip));
  assert.equal(cells[CSV_COLUMNS.indexOf('baseline_bottles')], '');
  assert.equal(cells[CSV_COLUMNS.indexOf('baseline_sureness')], 'forgot');
});

// --- counting at a spot --------------------------------------------------------------

// evidence/ stays on the team's computers (not on GitHub), so skip without it.
test('the spot count header matches evidence/litter-counts.csv', { skip: !existsSync(new URL('../evidence/litter-counts.csv', import.meta.url)) }, () => {
  const file = readFileSync(new URL('../evidence/litter-counts.csv', import.meta.url), 'utf8');
  assert.equal(file.trim().split(/\r?\n/)[0], SPOT_CSV_HEADER);
  assert.equal(SPOT_CSV_HEADER, 'count_id,date,place,minutes,water_bottles,juice_soda,bags,food_packs,charcoal_wood,other,total,water_bottle_share_pct,app_version');
});

test('a spot count makes one tidy row', () => {
  const spot = createSpotCount({ id: 'LC-4F7K', date: '2026-12-13', place: 'liwa', minutes: 20, counts: COUNTS });
  assert.equal(spotCsvRow(spot), `LC-4F7K,2026-12-13,liwa,20,8,12,6,10,3,2,41,20,${APP_VERSION}`);
});

test('a clean spot is zeros with a blank share, and bad values never get in', () => {
  const clean = createSpotCount({ id: 'LC-AAAA', date: '2026-12-13', place: 'the moon', minutes: -5, counts: {} });
  assert.equal(spotCsvRow(clean), `LC-AAAA,2026-12-13,,,0,0,0,0,0,0,0,,${APP_VERSION}`);
  assert.equal(cellsOf(spotCsvRow(null)).length, SPOT_CSV_COLUMNS.length);
  assert.doesNotMatch(spotCsvRow(null), /NaN|undefined|null|Infinity/);
});

test('spot names and places', () => {
  assert.match(newCountId(), /^LC-[A-Z0-9]{4}$/);
  assert.match(newCountId(() => 0.999999), /^LC-/);
  assert.deepEqual(SPOT_PLACES, ['liwa', 'dhafra', 'sharjah', 'other-emirate']);
});

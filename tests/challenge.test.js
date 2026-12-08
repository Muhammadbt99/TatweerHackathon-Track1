// Checks on the camp challenge (src/features/challenge/): the badge rules,
// the day log, the words, and THE KEY RULE: badges reward counting, using
// the jugs, finishing and honesty, and NEVER a low number of plastic bottles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BADGES, BADGE_IDS, REFILL_REGULAR_FILLS, badgesFor, earnedCount, nextBadge, newlyEarned, badgeCollection,
} from '../src/features/challenge/badges.js';
import {
  localDay, emptyEntry, cleanEntry, noteCounters, counterValues, cleanStore, entryFor, withEntry,
} from '../src/features/challenge/day-log.js';
import { MOTIF_NAMES, scallopPath } from '../src/features/challenge/medals.js';
import challenge, { demoEntry } from '../src/features/challenge/index.js';
import en from '../src/features/challenge/strings.en.js';
import ar from '../src/features/challenge/strings.ar.js';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import { CORE_SCREENS } from '../src/screens/index.js';
import { makeDemoState } from '../src/store.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const FEATURE_JS = ['index.js', 'badges.js', 'day-log.js', 'medals.js'].map((name) => `src/features/challenge/${name}`);

// A trip that has done everything, and its log: every badge earned.
function fullTrip() {
  return {
    code: 'RC-TEST',
    createdAt: '2026-12-12T08:00:00.000Z',
    plan: { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 },
    planResult: { jugs: 4, totalLitres: 70.4 },
    baseline: { people: 4, days: 2, bottles: 36, sureness: 'good-guess' },
    counters: { bottlesOpened: 9, jugFills: 12 },
    end: {
      actualPeople: 4, actualDays: 2, bottlesInRubbish: 8, jugsUsed: 3, refilledDuringTrip: false,
      refillPlace: '', useAgain: 'yes', annoying: '', other: '', finishedAt: '2026-12-13T14:00:00.000Z',
    },
  };
}
function fullLog() {
  return { last: { bottlesOpened: 9, jugFills: 12 }, days: ['2026-12-12', '2026-12-13'], startedOn: '2026-12-12', seen: [] };
}
const byId = (list) => Object.fromEntries(list.map((b) => [b.id, b]));
const earned = (trip, log) => byId(badgesFor(trip, log));

// --- the badges -------------------------------------------------------------------

test('there are 10 badges, each with its own id and a drawn motif', () => {
  assert.equal(BADGES.length, 10);
  assert.equal(new Set(BADGE_IDS).size, 10);
  for (const badge of BADGES) assert.ok(MOTIF_NAMES.includes(badge.motif), `${badge.id} has no drawing`);
  assert.equal(new Set(BADGES.map((b) => b.motif)).size, 10, 'every badge has its own picture');
});

test('a trip that did everything earns all 10 badges', () => {
  const list = badgesFor(fullTrip(), fullLog());
  assert.equal(earnedCount(list), 10);
  assert.equal(nextBadge(list), null);
});

// For each badge: a change that locks it, and (where it helps) one that
// unlocks it again.
test('Planner: needs a plan with people and days', () => {
  assert.equal(earned(fullTrip(), fullLog()).planner.earned, true);
  assert.equal(earned({ ...fullTrip(), plan: null }, fullLog()).planner.earned, false);
  assert.equal(earned({ ...fullTrip(), plan: { people: 0, days: 2 } }, fullLog()).planner.earned, false);
});

test('Honest count: every last-trip answer, and ANY "how sure" answer (a rough guess is honest)', () => {
  for (const sureness of ['counted', 'good-guess', 'rough-guess']) {
    const trip = fullTrip();
    trip.baseline.sureness = sureness;
    assert.equal(earned(trip, fullLog()).honest.earned, true, sureness);
  }
  const noSure = fullTrip();
  delete noSure.baseline.sureness;
  assert.equal(earned(noSure, fullLog()).honest.earned, false);
  assert.equal(earned({ ...fullTrip(), baseline: null }, fullLog()).honest.earned, false);
  const noBottles = fullTrip();
  noBottles.baseline.bottles = null;
  assert.equal(earned(noBottles, fullLog()).honest.earned, false, 'the bottle box must be filled in');
});

test('Jug crew: a plan with jugs and a trip that has started', () => {
  const notStarted = { ...fullTrip(), end: null };
  assert.equal(earned(notStarted, emptyEntry())['jug-crew'].earned, false);
  assert.equal(earned(notStarted, { ...emptyEntry(), startedOn: '2026-12-12' })['jug-crew'].earned, true);
  assert.equal(earned({ ...fullTrip(), planResult: { jugs: 0 } }, fullLog())['jug-crew'].earned, false);
});

test('First pour and Refill regular: fills from the big jugs', () => {
  const trip = fullTrip();
  trip.counters.jugFills = 0;
  let b = earned(trip, fullLog());
  assert.equal(b['first-pour'].earned, false);
  assert.deepEqual(b['refill-regular'].progress, { have: 0, need: REFILL_REGULAR_FILLS });
  trip.counters.jugFills = 1;
  b = earned(trip, fullLog());
  assert.equal(b['first-pour'].earned, true);
  assert.equal(b['refill-regular'].earned, false);
  trip.counters.jugFills = REFILL_REGULAR_FILLS - 1;
  assert.equal(earned(trip, fullLog())['refill-regular'].earned, false);
  trip.counters.jugFills = REFILL_REGULAR_FILLS;
  b = earned(trip, fullLog());
  assert.equal(b['refill-regular'].earned, true);
  assert.deepEqual(b['refill-regular'].progress, { have: REFILL_REGULAR_FILLS, need: REFILL_REGULAR_FILLS });
});

test('Day counter and Every-day counter: days with counting, against the trip\'s real length', () => {
  const trip = fullTrip();
  const none = { ...fullLog(), days: [] };
  const one = { ...fullLog(), days: ['2026-12-12'] };
  assert.equal(earned(trip, none)['day-counter'].earned, false);
  assert.equal(earned(trip, one)['day-counter'].earned, true);
  assert.equal(earned(trip, one)['every-day'].earned, false);
  assert.deepEqual(earned(trip, one)['every-day'].progress, { have: 1, need: 2 });
  // They really stayed 1 day: 1 day of counting is every day.
  const short = fullTrip();
  short.end.actualDays = 1;
  assert.equal(earned(short, one)['every-day'].earned, true);
  // No After screen yet: the planned days count.
  const planned = { ...fullTrip(), end: null };
  planned.plan.days = 3;
  assert.deepEqual(earned(planned, fullLog())['every-day'].progress, { have: 2, need: 3 });
});

test('Bin check: the rubbish count was entered, whatever the number (0 and 5000 both earn it)', () => {
  for (const n of [0, 1, 8, 5000]) {
    const trip = fullTrip();
    trip.end.bottlesInRubbish = n;
    assert.equal(earned(trip, fullLog())['bin-check'].earned, true, String(n));
  }
  const empty = fullTrip();
  empty.end.bottlesInRubbish = null; // left empty on the After screen
  assert.equal(earned(empty, fullLog())['bin-check'].earned, false);
});

test('Trip complete: the After screen was finished', () => {
  assert.equal(earned({ ...fullTrip(), end: null }, fullLog())['trip-complete'].earned, false);
  assert.equal(earned(fullTrip(), fullLog())['trip-complete'].earned, true);
});

test('Camel friend: every step of a whole trip, with "4 of 5 steps" progress', () => {
  assert.equal(earned(fullTrip(), fullLog())['camel-friend'].earned, true);
  const trip = fullTrip();
  trip.end.bottlesInRubbish = null;
  const b = earned(trip, fullLog())['camel-friend'];
  assert.equal(b.earned, false);
  assert.deepEqual(b.progress, { have: 4, need: 5 });
  assert.equal(earned(fullTrip(), { ...fullLog(), days: [] })['camel-friend'].earned, false);
});

test('old trips and junk data never crash and never give NaN', () => {
  const trips = [
    null, undefined, {}, 'junk', [],
    { plan: 'x', counters: 'y', end: 5 },
    { plan: { people: '4', days: 2.5 } },
    { counters: { jugFills: NaN, bottlesOpened: -3 } },
    { counters: { jugFills: 2.5 } },
    { counters: { jugFills: Infinity } },
    { end: {} },
    { end: { actualDays: 0 }, plan: { people: 2, days: 0 } },
    { plan: { people: 2, days: 2 } }, // a trip saved before planResult existed
    { baseline: { people: 4, days: 2, bottles: '36', sureness: 'sure' } },
  ];
  const logs = [null, undefined, 'junk', [], { days: 'x' }, { days: [1, null, '2026-13-99x', '2026-12-12', '2026-12-12'] }, { last: 'x', seen: 'y' }];
  for (const trip of trips) {
    for (const log of logs) {
      const list = badgesFor(trip, log);
      assert.equal(list.length, 10);
      for (const b of list) {
        assert.equal(typeof b.earned, 'boolean', `${b.id} for ${JSON.stringify(trip)}`);
        if (b.progress !== null) {
          for (const v of [b.progress.have, b.progress.need]) assert.ok(Number.isInteger(v) && v >= 0, `${b.id} progress ${JSON.stringify(b.progress)}`);
          assert.ok(b.progress.have <= b.progress.need);
        }
      }
      assert.doesNotMatch(JSON.stringify(list), /NaN|Infinity/);
    }
  }
  // An empty trip earns nothing.
  assert.equal(earnedCount(badgesFor({}, null)), 0);
});

test('nextBadge, newlyEarned and the collection over several trips', () => {
  const trip = { ...fullTrip(), end: null };
  trip.counters.jugFills = 3;
  const list = badgesFor(trip, { ...emptyEntry(), days: ['2026-12-12'], startedOn: '2026-12-12' });
  assert.equal(nextBadge(list).id, 'refill-regular');
  assert.deepEqual(newlyEarned(list, ['planner', 'honest']), ['jug-crew', 'first-pour', 'day-counter']);
  const collection = badgeCollection([{ trip: fullTrip(), entry: fullLog() }, { trip, entry: emptyEntry() }]);
  const counts = Object.fromEntries(collection.map((c) => [c.id, c.trips]));
  assert.equal(counts.planner, 2);
  assert.equal(counts['camel-friend'], 1);
  assert.deepEqual(badgeCollection([]).map((c) => c.trips), new Array(10).fill(0));
});

// --- THE KEY RULE ---------------------------------------------------------------

// Every place a bottle count can live. Its VALUE must never change a badge.
const BOTTLE_FIELDS = {
  'baseline.bottles': (trip, v) => { trip.baseline.bottles = v; },
  'counters.bottlesOpened': (trip, v) => { trip.counters.bottlesOpened = v; },
  'end.bottlesInRubbish': (trip, v) => { trip.end.bottlesInRubbish = v; },
  // A counter another feature might add later (for example other drinks).
  'counters.otherDrinks': (trip, v) => { trip.counters.otherDrinks = v; },
};
const BOTTLE_VALUES = [0, 1, 2, 7, 36, 99, 500, 5000];

test('KEY RULE: the number of bottles never changes a badge (0 and 5000 earn exactly the same)', () => {
  // Several kinds of trip: finished, half-way, counted little, counted a lot.
  const bases = [];
  for (const jugFills of [0, 1, 9, 10, 40]) {
    for (const days of [[], ['2026-12-12'], ['2026-12-12', '2026-12-13']]) {
      for (const finished of [true, false]) {
        const trip = fullTrip();
        trip.counters.jugFills = jugFills;
        if (!finished) trip.end = { bottlesInRubbish: null };
        bases.push({ trip, log: { ...fullLog(), days } });
      }
    }
  }
  for (const { trip, log } of bases) {
    for (const [field, setValue] of Object.entries(BOTTLE_FIELDS)) {
      const results = BOTTLE_VALUES.map((v) => {
        const copy = structuredClone(trip);
        setValue(copy, v);
        return badgesFor(copy, log);
      });
      for (const r of results.slice(1)) {
        assert.deepEqual(r, results[0], `changing ${field} changed a badge`);
      }
    }
  }
});

test('KEY RULE: counting bottles up OR down marks the day the same way (honest corrections count)', () => {
  const start = { ...emptyEntry(), last: { bottlesOpened: 9, jugFills: 12 } };
  const results = [0, 3, 8, 10, 20, 500].map((n) => {
    const trip = fullTrip();
    trip.counters.bottlesOpened = n;
    return noteCounters(start, trip, '2026-12-13').entry.days;
  });
  for (const days of results) assert.deepEqual(days, ['2026-12-13']);
});

test('KEY RULE: in the code, a bottle count is only ever checked with isCount (was it entered?)', () => {
  const rules = withoutComments(read('src/features/challenge/badges.js'));
  const field = /\b(bottles|bottlesOpened|bottlesInRubbish)\b/g;
  const mentions = [...rules.matchAll(field)].length;
  const wrapped = [...rules.matchAll(/isCount\(\s*[\w.?]+\.(bottles|bottlesOpened|bottlesInRubbish)\s*\)/g)].length;
  assert.ok(mentions > 0, 'expected the rules to check that bottle counts were entered');
  assert.equal(mentions, wrapped, 'badges.js may only read a bottle count inside isCount(...)');
  // The other files never read a bottle count at all.
  for (const file of FEATURE_JS.filter((f) => !f.endsWith('badges.js'))) {
    assert.doesNotMatch(withoutComments(read(file)), /\b(bottlesOpened|bottlesInRubbish)\b|\.bottles\b/, `${file} reads a bottle count`);
  }
});

test('KEY RULE: the challenge never reads the results (% change, bottles avoided, claim)', () => {
  for (const file of FEATURE_JS) {
    assert.doesNotMatch(withoutComments(read(file)), /changePct|claimHeld|bottlesAvoided|PerPersonDay|aedSaved|bottlesCounted|ctx\.results/, file);
  }
});

test('KEY RULE: no badge words praise fewer, zero or a % cut, and the rule is written at the top', () => {
  for (const [key, text] of Object.entries(en)) {
    if (!key.startsWith('challenge.badge.')) continue;
    assert.doesNotMatch(text, /\bfewer\b|\bzero\b|\bless\b|%|\bcut\b|\bno bottles?\b/i, key);
  }
  for (const file of ['src/features/challenge/badges.js', 'src/features/challenge/index.js']) {
    assert.match(read(file).slice(0, 1200), /THE KEY RULE/, `${file} must start with the key rule`);
  }
});

// --- the day log ---------------------------------------------------------------------

test('localDay is the phone\'s own date, not the UTC date', () => {
  // 00:30 on 13 Dec on the phone: in the UAE that is still 12 Dec in UTC.
  assert.equal(localDay(new Date(2026, 11, 13, 0, 30)), '2026-12-13');
  assert.equal(localDay(new Date(2026, 11, 12, 23, 45)), '2026-12-12');
});

test('the first look remembers the counts without guessing a day', () => {
  const { entry, changed } = noteCounters(null, fullTrip(), '2026-12-12');
  assert.equal(changed, true);
  assert.deepEqual(entry.last, { bottlesOpened: 9, jugFills: 12 });
  assert.deepEqual(entry.days, []);
  assert.equal(entry.startedOn, null);
});

test('a counter change records today once; no change records nothing', () => {
  const trip = fullTrip();
  let { entry } = noteCounters(null, trip, '2026-12-12', { started: true });
  assert.equal(entry.startedOn, '2026-12-12');
  let r = noteCounters(entry, trip, '2026-12-12');
  assert.equal(r.changed, false);
  trip.counters.jugFills += 1;
  r = noteCounters(r.entry, trip, '2026-12-12');
  assert.equal(r.changed, true);
  assert.deepEqual(r.entry.days, ['2026-12-12']);
  trip.counters.jugFills += 1;
  r = noteCounters(r.entry, trip, '2026-12-12');
  assert.deepEqual(r.entry.days, ['2026-12-12'], 'the same day only once');
  trip.counters.bottlesOpened += 1;
  r = noteCounters(r.entry, trip, '2026-12-13', { started: true });
  assert.deepEqual(r.entry.days, ['2026-12-12', '2026-12-13']);
  assert.equal(r.entry.startedOn, '2026-12-12', 'the start day never moves');
  // The old entry was not changed (a new one is returned each time).
  assert.deepEqual(entry.days, []);
});

test('broken saved logs are cleaned, and trips are kept apart by code', () => {
  assert.deepEqual(cleanEntry('junk'), emptyEntry());
  const clean = cleanEntry({ last: { jugFills: 3, bad: -1, x: 'y' }, days: ['2026-12-13', 'x', '2026-12-12', '2026-12-13'], startedOn: 'today', seen: ['planner', 7, 'BAD ID'] });
  assert.deepEqual(clean, { last: { jugFills: 3 }, days: ['2026-12-12', '2026-12-13'], startedOn: null, seen: ['planner'] });
  assert.deepEqual(counterValues({ counters: { a: 1, b: NaN, c: -2 } }), { a: 1 });
  assert.deepEqual(cleanStore(null), { version: 1, trips: {} });
  const store = withEntry(cleanStore({ trips: { 'RC-AAAA': { days: ['2026-12-01'] } } }), 'RC-BBBB', fullLog());
  assert.deepEqual(entryFor(store, 'RC-AAAA').days, ['2026-12-01']);
  assert.deepEqual(entryFor(store, 'RC-BBBB').days, fullLog().days);
  assert.deepEqual(entryFor(store, 'RC-NONE'), emptyEntry());
});

// --- demo, feature shape, words and drawings ------------------------------------------------

test('demo mode shows a believable partial set, with nothing to celebrate on load', () => {
  const { trip } = makeDemoState();
  const entry = demoEntry(trip);
  const list = badgesFor(trip, entry);
  const n = earnedCount(list);
  assert.ok(n > 3 && n < 10, `demo earns ${n} of 10`);
  assert.equal(byId(list)['every-day'].earned, false, 'the demo counted on day 1 only');
  assert.deepEqual(newlyEarned(list, entry.seen), []);
});

test('the challenge is registered and uses the trip, results, screen and sources slots', () => {
  assert.ok(FEATURES.includes(challenge));
  assert.deepEqual(featureProblems(challenge, { takenScreenIds: CORE_SCREENS.map((s) => s.id) }), []);
  assert.equal(challenge.tripWidgets.length, 1);
  assert.equal(challenge.resultsWidgets.length, 1);
  assert.deepEqual(challenge.screens.map((s) => [s.id, s.nav]), [['challenge-badges', true]]);
  // Every number it shows has a source row: the camel figure (source) and
  // the fills needed for Refill regular (team choice).
  assert.deepEqual(challenge.sources.map((s) => [s.value, s.basis]), [[300, 'source'], [REFILL_REGULAR_FILLS, 'team choice']]);
});

test('every badge has a name, what it was for and how to earn it, in English and Arabic', () => {
  for (const id of BADGE_IDS) {
    for (const part of ['name', 'what', 'how']) {
      const key = `challenge.badge.${id}.${part}`;
      assert.ok(en[key]?.trim(), `missing English ${key}`);
      assert.ok(ar[key]?.trim(), `missing Arabic ${key}`);
    }
  }
});

test('the Arabic draft has every English key, the same placeholders, and Western digits', () => {
  const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  const pluralBase = (key) => key.replace(/\.(zero|one|two|few|many|other)$/, '');
  for (const key of Object.keys(en)) assert.ok(key in ar, `Arabic is missing ${key}`);
  for (const [key, text] of Object.entries(ar)) {
    const base = pluralBase(key);
    if (base !== key) {
      // Arabic plural forms: "one trip" needs no number, but nothing new may appear.
      assert.ok(`${base}.other` in en, `${key} has no English plural`);
      for (const hole of holes(text)) assert.ok(holes(en[`${base}.other`]).includes(hole), `${key}: unknown {${hole}}`);
    } else {
      assert.ok(key in en, `Arabic has a key English does not: ${key}`);
      assert.deepEqual(holes(text), holes(en[key]), `placeholders differ for ${key}`);
    }
    assert.doesNotMatch(text, /[٠-٩۰-۹]/, `${key} uses Arabic-Indic digits`);
  }
  assert.match(read('src/features/challenge/strings.ar.js').slice(0, 300), /DRAFT FOR REVIEW/);
});

test('the medal edge drawing is a closed path with no NaN', () => {
  const d = scallopPath(50, 82, 35, 18);
  assert.match(d, /^M[\d.]+ [\d.]+(A[\d. ]+)+Z$/);
  assert.equal((d.match(/A/g) ?? []).length, 18);
});

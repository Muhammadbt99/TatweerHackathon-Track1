// Checks on the Team results board (src/features/board/): the CSV reader,
// the row checks, the sums and pass rules, every word on the page in English
// and Arabic (never NaN, undefined or a made-up number), and that data.js
// is up to date with the CSV files in evidence/.
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FEATURES } from '../src/features/registry.js';
import { setLanguage, STRINGS } from '../src/strings.js';
import { pickScreen } from '../src/ui/routes.js';
import { CSV_COLUMNS, CSV_HEADER, toCsvRow } from '../src/trip.js';
import { makeDemoState } from '../src/store.js';
import board from '../src/features/board/index.js';
import { parseCsv } from '../src/features/board/csv.js';
import {
  tripRecordsFromText, recordsFromHeaderCsv, checkTrips, checkGatherings, checkAppTests,
  TRIP_FIELDS, TRIP_ROW_LENGTHS, GATHERING_FIELDS, APP_TEST_FIELDS,
} from '../src/features/board/rows.js';
import { median, tripSummary, changeBars, pairResult, gatheringSummary, appTestSummary } from '../src/features/board/maths.js';
import { boardModel, boardView, changeText } from '../src/features/board/view.js';
import { EXAMPLE_FILES } from '../src/features/board/examples.js';
import * as DATA from '../src/features/board/data.js';
import { boardDataText, boardData, DATA_PATH } from '../tools/board-data.mjs';

// The board's words, added to t() only while a test needs them. (All test
// files run in one process, and tests/features.test.js checks that loading
// the features adds every word for the first time.)
function addBoardWords() {
  for (const [lang, table] of Object.entries(board.strings)) {
    for (const [key, text] of Object.entries(table)) if (!(key in STRINGS[lang])) STRINGS[lang][key] = text;
  }
}
function removeBoardWords() {
  for (const [lang, table] of Object.entries(board.strings)) {
    for (const key of Object.keys(table)) delete STRINGS[lang][key];
  }
}
function withBoardWords() {
  before(addBoardWords);
  after(removeBoardWords);
}

const root = new URL('../', import.meta.url);
// evidence/ stays on the team's computers (not on GitHub); tests that read it skip without it.
const HAVE_EVIDENCE = existsSync(new URL('evidence/gathering-results.csv', root)) && existsSync(new URL('evidence/usability-results.csv', root));

// --- helpers ---------------------------------------------------------------------

// A trip row the way the app's "Copy as a spreadsheet row" makes it.
const DEMO_ROW = toCsvRow(makeDemoState().trip);

// A full row with some columns changed.
function row(changes = {}) {
  const cells = Object.fromEntries(CSV_COLUMNS.map((c) => [c, '']));
  Object.assign(cells, { trip_code: 'RC-TEST', group: 'app', test_date: '2026-12-13' }, changes);
  return CSV_COLUMNS.map((c) => cells[c]).join(',');
}

const tripRecord = (values, source = 'file', line = 1) => ({
  source, line, values: { trip_code: 'RC-T', group: 'app', count_source: '', change_pct: '', bottles_avoided: '', claim_held: '', ...values },
});

const trip = (changePct, { group = 'app', avoided = null, held, code = `RC-${changePct}`, source = 'file' } = {}) => ({
  source, code, group, countSource: null, changePct, bottlesAvoided: avoided, claimHeld: held === undefined ? (changePct === null ? null : changePct <= -50) : held,
});

const gathering = (id, type, people, bottles, extra = {}) => ({
  source: 'file', id, type, placeType: 'majlis', people, hours: 3, bottles, partnerId: '', markedNotFair: false, ...extra,
});
const pair = (normal, jugs, extra = {}) => [
  gathering(`${normal.id}`, 'baseline', normal.people, normal.bottles, { partnerId: jugs.id, ...extra.normal }),
  gathering(`${jugs.id}`, 'jugs', jugs.people, jugs.bottles, { partnerId: normal.id, ...extra.jugs }),
];

const gRecord = (line, values) => ({ source: 'file', line, values });

function inLanguage(code, fn) {
  try {
    setLanguage(code);
    return fn();
  } finally {
    setLanguage('en');
  }
}

// Every piece of text in a view, however deep.
function allText(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (typeof value === 'number') assert.ok(Number.isFinite(value), `a number on the page is ${value}`);
  else if (Array.isArray(value)) value.forEach((v) => allText(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => allText(v, out));
  else assert.ok(value === null || value === false || value === true, `unexpected ${value}`);
  return out;
}

function assertHonestText(view, where) {
  for (const text of allText(view)) {
    assert.doesNotMatch(text, /NaN|Infinity|undefined|\bnull\b|not entered/, `${where}: "${text}"`);
    assert.doesNotMatch(text, /^board\.|\{\w+\}/, `${where}: unfinished words "${text}"`);
  }
}

const files = ({ trips = [], gatherings = [], appTests = [], tripsFound = true } = {}) => ({
  trips: { file: 'evidence/results.csv', found: tripsFound, records: trips, skipped: [] },
  gatherings: { file: 'evidence/gathering-results.csv', found: true, records: gatherings, skipped: [] },
  appTests: { file: 'evidence/usability-results.csv', found: true, records: appTests, skipped: [] },
});

// --- the CSV reader ----------------------------------------------------------------

describe('parseCsv', () => {
  it('splits cells by commas, and keeps empty cells', () => {
    assert.deepEqual(parseCsv('a,b,,d').rows, [{ line: 1, cells: ['a', 'b', '', 'd'] }]);
  });

  it('reads quoted cells with commas, doubled quotes and new lines', () => {
    const { rows, problems } = parseCsv('x,"hot, windy","say ""hi""","two\nlines",y\nnext,row');
    assert.deepEqual(problems, []);
    assert.deepEqual(rows[0].cells, ['x', 'hot, windy', 'say "hi"', 'two\nlines', 'y']);
    assert.deepEqual(rows[1], { line: 3, cells: ['next', 'row'] }, 'line numbers count the line inside the quotes');
  });

  it('reads Windows (\\r\\n), Unix (\\n) and old Mac (\\r) line ends, a BOM, and skips empty lines', () => {
    const want = [['a', 'b'], ['c', 'd']];
    for (const text of ['a,b\r\nc,d\r\n', 'a,b\nc,d', 'a,b\rc,d\r', '﻿a,b\n\n\r\nc,d\n\n']) {
      assert.deepEqual(parseCsv(text).rows.map((r) => r.cells), want, JSON.stringify(text));
    }
  });

  it('refuses a row with a quote that is never closed, or text after a closing quote', () => {
    const open = parseCsv('a,b\nc,"never closed\nd,e');
    assert.deepEqual(open.rows.map((r) => r.cells), [['a', 'b']]);
    assert.deepEqual(open.problems, [{ line: 2, reason: 'unclosedQuote' }]);
    const after = parseCsv('a,"b"x,c\nd,e');
    assert.deepEqual(after.rows.map((r) => r.cells), [['d', 'e']]);
    assert.deepEqual(after.problems, [{ line: 1, reason: 'textAfterQuote' }]);
  });

  it('copes with nothing at all', () => {
    for (const text of ['', null, undefined, '\n\r\n', '﻿']) assert.deepEqual(parseCsv(text), { rows: [], problems: [] });
  });
});

// --- family trip rows ------------------------------------------------------------------

describe('trip rows (pasted, or from evidence/results.csv)', () => {
  it('reads a row made by the app, with or without the header line', () => {
    for (const text of [DEMO_ROW, `${CSV_HEADER}\r\n${DEMO_ROW}\r\n`]) {
      const { records, skipped } = tripRecordsFromText(text);
      assert.deepEqual(skipped, []);
      assert.equal(records.length, 1);
      assert.deepEqual(Object.keys(records[0].values), TRIP_FIELDS);
      const { trips } = checkTrips(records);
      assert.equal(trips[0].code, 'RC-DEMO');
      assert.equal(trips[0].changePct, -77);
      assert.equal(trips[0].claimHeld, true);
      assert.equal(trips[0].bottlesAvoided, 28);
    }
  });

  it('accepts rows from older app versions (27 and 30 cells), and Sheets\' extra empty cells', () => {
    assert.deepEqual(TRIP_ROW_LENGTHS, [27, 30, 34]);
    const cells = DEMO_ROW.split(',');
    for (const n of [27, 30]) assert.equal(tripRecordsFromText(cells.slice(0, n).join(',')).records.length, 1, `${n} cells`);
    assert.equal(tripRecordsFromText(`${DEMO_ROW},,,`).records.length, 1);
  });

  it('refuses rows with the wrong number of cells, and rows under someone else\'s header', () => {
    const short = tripRecordsFromText('RC-AAAA,app,2026-12-13,4,2');
    assert.equal(short.records.length, 0);
    assert.deepEqual(short.skipped, [{ source: 'pasted', line: 1, code: 'RC-AAAA', reason: 'cellCount', cells: 5 }]);
    assert.equal(tripRecordsFromText(`${DEMO_ROW},extra`).skipped[0].reason, 'cellCount');
    const moved = [...CSV_COLUMNS];
    [moved[1], moved[2]] = [moved[2], moved[1]];
    const bad = tripRecordsFromText(`${moved.join(',')}\n${DEMO_ROW}\n${CSV_HEADER}\n${DEMO_ROW}`);
    assert.deepEqual(bad.skipped.map((s) => s.reason), ['badHeader', 'underBadHeader']);
    assert.equal(bad.records.length, 1, 'a good header later makes rows count again');
  });

  it('checks every value it uses, and refuses a "yes" that does not match the change', () => {
    const reasons = (values) => checkTrips([tripRecord(values)]).skipped.map((s) => s.reason);
    assert.deepEqual(reasons({ trip_code: '' }), ['noCode']);
    assert.deepEqual(reasons({ group: 'family' }), ['oneOf']);
    assert.deepEqual(reasons({ count_source: 'guess' }), ['oneOf']);
    assert.deepEqual(reasons({ change_pct: 'abc' }), ['badNumber']);
    assert.deepEqual(reasons({ change_pct: '-50.5' }), ['badNumber']);
    assert.deepEqual(reasons({ bottles_avoided: '1e3' }), ['badNumber']);
    assert.deepEqual(reasons({ claim_held: 'maybe', change_pct: '-60' }), ['oneOf']);
    assert.deepEqual(reasons({ claim_held: 'yes' }), ['heldWithoutChange']);
    assert.deepEqual(reasons({ claim_held: 'yes', change_pct: '-49' }), ['heldDisagrees']);
    assert.deepEqual(reasons({ claim_held: 'no', change_pct: '-50' }), ['heldDisagrees']);
    assert.deepEqual(reasons({ claim_held: 'yes', change_pct: '-50' }), [], 'exactly 50% fewer reaches the goal');
    assert.deepEqual(reasons({ claim_held: 'no', change_pct: '30', bottles_avoided: '-6' }), [], 'more bottles is a real result');
  });

  it('counts a trip code once: the team\'s file wins over a pasted copy', () => {
    const { trips, skipped } = checkTrips([
      tripRecord({ trip_code: 'RC-AAAA', change_pct: '-60', claim_held: 'yes' }),
      tripRecord({ trip_code: 'rc-aaaa', change_pct: '-10', claim_held: 'no' }, 'pasted', 1),
    ]);
    assert.equal(trips.length, 1);
    assert.equal(trips[0].source, 'file');
    assert.deepEqual(skipped.map((s) => [s.source, s.reason]), [['pasted', 'duplicate']]);
  });

  it('never turns an empty cell into 0', () => {
    const { trips } = checkTrips([tripRecord({})]);
    assert.deepEqual([trips[0].changePct, trips[0].bottlesAvoided, trips[0].claimHeld], [null, null, null]);
  });
});

// --- the sums --------------------------------------------------------------------------

describe('trip sums', () => {
  it('median: the middle number, rounded toward zero, null for nothing', () => {
    assert.equal(median([]), null);
    assert.equal(median([-20, -70, -55]), -55);
    assert.equal(median([-49, -50]), -49, '-49.5 must not become a -50 the trips did not reach');
    assert.equal(median([1, 2]), 1);
    assert.equal(Object.is(median([-1, 0]), -0), false);
    assert.equal(median([NaN, 5]), 5);
  });

  it('nothing in, nothing made up', () => {
    const s = tripSummary([]);
    assert.deepEqual(
      [s.trips, s.held, s.heldPct, s.avoided, s.avoidedFrom, s.medianChange, s.medianFrom],
      [0, 0, null, null, 0, null, 0],
    );
  });

  it('X of N, and a percentage only from 5 trips up (rounded down)', () => {
    const four = tripSummary([trip(-60), trip(-55), trip(-10), trip(null)]);
    assert.deepEqual([four.held, four.notHeld, four.cantTell, four.trips, four.heldPct], [2, 1, 1, 4, null]);
    const six = tripSummary([trip(-60), trip(-55), trip(-10), trip(null), trip(-80), trip(0)]);
    assert.equal(six.heldPct, 50);
    const three = tripSummary([trip(-60), trip(-55), trip(-10), trip(null), trip(-1), trip(5)]);
    assert.equal(three.heldPct, 33, '2 of 6 = 33.3, rounded down');
  });

  it('adds bottles avoided only from rows that have it, and counts only app families', () => {
    const s = tripSummary([
      trip(-60, { avoided: 20 }), trip(20, { avoided: -4 }), trip(null),
      trip(-90, { group: 'comparison', avoided: 50 }),
    ]);
    assert.equal(s.avoided, 16);
    assert.equal(s.avoidedFrom, 2);
    assert.equal(s.trips, 3);
    assert.equal(s.medianChange, -20);
    assert.equal(s.medianFrom, 2);
    assert.equal(s.comparison, 1);
    assert.equal(s.comparisonMedian, -90);
  });

  it('one bar per trip with a change, app trips first', () => {
    const { bars, noChange } = changeBars([trip(-10, { group: 'comparison', code: 'CMP-1' }), trip(-60, { code: 'RC-A' }), trip(null, { code: 'RC-B' })]);
    assert.deepEqual(bars.map((b) => b.code), ['RC-A', 'CMP-1']);
    assert.deepEqual(noChange, ['RC-B']);
  });
});

// --- the gathering test: evidence/gathering-test.md, section 1 ----------------------------

describe('gathering pass rules', () => {
  it('per person, change (toward zero) and "held" at exactly half', () => {
    const half = pairResult(gathering('G-01', 'baseline', 20, 20), gathering('G-02', 'jugs', 20, 10));
    assert.deepEqual(half, { normalPerPerson: 1, jugsPerPerson: 0.5, changePct: -50, held: true });
    const justOver = pairResult(gathering('G-01', 'baseline', 20, 20), gathering('G-02', 'jugs', 20, 11));
    assert.equal(justOver.held, false);
    assert.equal(justOver.changePct, -45);
    // 1000 per 1000 vs 501 per 1000: -49.9% shows as -49, and is not held.
    const close = pairResult(gathering('G-01', 'baseline', 1000, 1000), gathering('G-02', 'jugs', 1000, 501));
    assert.deepEqual([close.changePct, close.held], [-49, false]);
    // Different numbers of people: 31 per 24 vs 9 per 22.
    const real = pairResult(gathering('G-01', 'baseline', 24, 31), gathering('G-02', 'jugs', 22, 9));
    assert.deepEqual(real, { normalPerPerson: 1.29, jugsPerPerson: 0.41, changePct: -68, held: true });
  });

  it('0 water bottles at the normal gathering: could not be tested, never a pass', () => {
    const r = pairResult(gathering('G-01', 'baseline', 20, 0), gathering('G-02', 'jugs', 20, 0));
    assert.deepEqual([r.changePct, r.held], [null, null]);
    const s = gatheringSummary(pair({ id: 'G-01', people: 20, bottles: 0 }, { id: 'G-02', people: 20, bottles: 0 }));
    assert.equal(s.verdict, 'notTested');
    assert.equal(s.counted, 0);
  });

  it('the verdict: none, one pair (early evidence), supported, failed', () => {
    assert.equal(gatheringSummary([]).verdict, 'none');
    const held = pair({ id: 'G-01', people: 20, bottles: 30 }, { id: 'G-02', people: 18, bottles: 5 });
    const held2 = pair({ id: 'G-03', people: 12, bottles: 10 }, { id: 'G-04', people: 12, bottles: 5 });
    const notHeld = pair({ id: 'G-05', people: 15, bottles: 10 }, { id: 'G-06', people: 15, bottles: 6 });
    assert.equal(gatheringSummary(held).verdict, 'earlyHeld');
    assert.equal(gatheringSummary(notHeld).verdict, 'earlyNotHeld');
    assert.equal(gatheringSummary([...held, ...held2]).verdict, 'supported');
    const failed = gatheringSummary([...held, ...held2, ...notHeld]);
    assert.deepEqual([failed.verdict, failed.counted, failed.held], ['failed', 3, 2]);
  });

  it('only a complete pair counts: one gathering alone is "could not be tested"', () => {
    const s = gatheringSummary([gathering('G-01', 'baseline', 20, 30)]);
    assert.equal(s.verdict, 'notTested');
    assert.deepEqual(s.pairs.map((p) => p.complete), [false]);
    const jugsOnly = gatheringSummary([gathering('G-02', 'jugs', 20, 3)]);
    assert.deepEqual(jugsOnly.pairs.map((p) => [p.normal, p.jugs.id]), [[null, 'G-02']]);
  });

  it('the link may be written on either row, but two rows pointing elsewhere are not a pair', () => {
    const onJugsRow = [gathering('G-01', 'baseline', 20, 30), gathering('G-02', 'jugs', 20, 3, { partnerId: 'G-01' })];
    assert.equal(gatheringSummary(onJugsRow).verdict, 'earlyHeld');
    const crossed = [gathering('G-01', 'baseline', 20, 30, { partnerId: 'G-02' }), gathering('G-02', 'jugs', 20, 3, { partnerId: 'G-09' })];
    assert.equal(gatheringSummary(crossed).verdict, 'notTested');
    const twoBaselines = [gathering('G-01', 'baseline', 20, 30, { partnerId: 'G-03' }), gathering('G-03', 'baseline', 20, 3)];
    assert.equal(gatheringSummary(twoBaselines).counted, 0);
  });

  it('an unfair pair stays on the board but never counts', () => {
    const cases = [
      [{ id: 'G-01', people: 9, bottles: 30 }, { id: 'G-02', people: 10, bottles: 2 }, {}, 'fewPeople'],
      [{ id: 'G-01', people: 10, bottles: 30 }, { id: 'G-02', people: 25, bottles: 2 }, {}, 'peopleDiffer'],
      [{ id: 'G-01', people: 20, bottles: 30 }, { id: 'G-02', people: 20, bottles: 2 }, { jugs: { placeType: 'desert-outing' } }, 'kind'],
      [{ id: 'G-01', people: 20, bottles: 30 }, { id: 'G-02', people: 20, bottles: 2 }, { normal: { markedNotFair: true } }, 'marked'],
    ];
    for (const [normal, jugs, extra, problem] of cases) {
      const s = gatheringSummary(pair(normal, jugs, extra));
      assert.equal(s.verdict, 'notTested', problem);
      assert.ok(s.pairs[0].problems.includes(problem), problem);
    }
    // 15 and 20 is fine; the difference is exactly a third: 10 and 15 is fine too.
    assert.equal(gatheringSummary(pair({ id: 'A', people: 15, bottles: 30 }, { id: 'B', people: 20, bottles: 2 })).counted, 1);
    assert.equal(gatheringSummary(pair({ id: 'A', people: 10, bottles: 30 }, { id: 'B', people: 15, bottles: 2 })).counted, 1);
  });

  it('lengths more than 1 hour apart: a warning, not a rule', () => {
    const s = gatheringSummary(pair({ id: 'A', people: 20, bottles: 30 }, { id: 'B', people: 20, bottles: 2 }, { jugs: { hours: 5 } }));
    assert.equal(s.pairs[0].hoursApart, true);
    assert.equal(s.counted, 1);
  });

  it('gathering rows: missing, broken or repeated numbers are not counted', () => {
    const base = { test_id: 'G-01', date: '2026-12-11', type: 'baseline', place_type: 'majlis', people: '20', hours: '3', water_bottles_thrown: '30', comparison_test_id: 'G-02', marked_not_fair: 'no' };
    const reasons = (changes) => checkGatherings([gRecord(2, { ...base, ...changes })]).skipped.map((s) => s.reason);
    assert.deepEqual(reasons({}), []);
    assert.deepEqual(reasons({ people: '' }), ['missing']);
    assert.deepEqual(reasons({ people: '0' }), ['notPositive']);
    assert.deepEqual(reasons({ people: 'twenty' }), ['badNumber']);
    assert.deepEqual(reasons({ water_bottles_thrown: '' }), ['missing']);
    assert.deepEqual(reasons({ water_bottles_thrown: '-3' }), ['badNumber']);
    assert.deepEqual(reasons({ hours: 'long' }), ['badNumber']);
    assert.deepEqual(reasons({ type: 'normal' }), ['oneOf']);
    const twice = checkGatherings([gRecord(2, base), gRecord(3, base)]);
    assert.deepEqual(twice.skipped.map((s) => s.reason), ['duplicate']);
  });
});

// --- the app test ---------------------------------------------------------------------------

describe('app test summary', () => {
  it('done alone out of the testers who have a result for that task', () => {
    const { testers, skipped } = checkAppTests([
      gRecord(2, { tester_id: 'U-06', task1_result: 'done', task2_result: 'help', task3_result: 'not-done', task4_result: '', task5_result: 'done' }),
      gRecord(3, { tester_id: 'U-07', task1_result: 'done', task2_result: 'done', task3_result: 'done', task4_result: '', task5_result: 'Done!' }),
      gRecord(4, { tester_id: 'U-08', task1_result: 'help', task2_result: 'done', task3_result: 'done', task4_result: '', task5_result: '' }),
    ]);
    assert.deepEqual(skipped.map((s) => [s.code, s.reason, s.column]), [['U-07', 'oneOf', 'task5_result']]);
    const summary = appTestSummary(testers);
    assert.deepEqual(summary[0], { task: 1, alone: 1, help: 1, notDone: 0, from: 2 });
    assert.deepEqual(summary[2], { task: 3, alone: 1, help: 0, notDone: 1, from: 2 });
    assert.equal(summary[3].from, 0, 'nobody did task 4: nothing to report');
  });
});

// --- every word on the page ----------------------------------------------------------------

describe('the words on the board', () => {
  withBoardWords();

  const fromText = tripRecordsFromText(`${DEMO_ROW}\n${DEMO_ROW}\nRC-X,app\n"open`, 'file');
  const broken = files({
    trips: [
      ...fromText.records,
      tripRecord({ trip_code: 'RC-NOW', change_pct: '' }),
      tripRecord({ trip_code: 'RC-BIG', change_pct: '400', claim_held: 'no', bottles_avoided: '-30' }),
      tripRecord({ trip_code: 'RC-BAD', change_pct: 'NaN' }),
      tripRecord({ trip_code: 'CMP-1', group: 'comparison', change_pct: '-5', claim_held: 'no' }),
    ],
    gatherings: [
      gRecord(2, { test_id: 'G-01', type: 'baseline', place_type: 'majlis', people: '0', water_bottles_thrown: '3' }),
      gRecord(3, { test_id: 'G-02', type: 'jugs', place_type: 'majlis', people: '12', water_bottles_thrown: '1', comparison_test_id: 'G-01', hours: '7' }),
      gRecord(4, { test_id: 'G-03', type: 'baseline', place_type: 'majlis', people: '12', water_bottles_thrown: '0', comparison_test_id: 'G-04', hours: '2' }),
      gRecord(5, { test_id: 'G-04', type: 'jugs', place_type: 'other', people: '40', water_bottles_thrown: '0', comparison_test_id: 'G-03', marked_not_fair: 'yes', hours: '5' }),
    ],
    appTests: [gRecord(2, { tester_id: 'U-01', task1_result: 'done' }), gRecord(3, { tester_id: 'U-01' }), gRecord(4, { tester_id: '' })],
    tripsFound: false,
  });
  broken.trips.skipped.push(...fromText.skipped);
  const partial = files({ trips: [tripRecord({ trip_code: 'RC-ONE', change_pct: '-60', claim_held: 'yes' })] });
  const cases = {
    empty: files({ tripsFound: false }),
    partial,
    broken,
    example: EXAMPLE_FILES,
    pasted: files(),
  };

  for (const lang of ['en', 'ar']) {
    for (const [name, data] of Object.entries(cases)) {
      it(`${name} data in ${lang}: no NaN, undefined, null or unfinished words`, () => {
        inLanguage(lang, () => {
          const pasted = name === 'pasted' ? tripRecordsFromText(DEMO_ROW).records : [];
          for (const today of ['2026-12-10', '2026-12-20', '']) assertHonestText(boardView(boardModel({ files: data, pasted }), { today }), `${name}/${lang}/${today}`);
        });
      });
    }
  }

  it('empty: "No results yet", the test date, and what will appear', () => {
    const before = boardView(boardModel({ files: cases.empty }), { today: '2026-12-10' });
    assert.equal(before.empty, true);
    assert.equal(before.emptyText, 'No results yet. Testing starts on 11 December 2026.');
    assert.equal(before.willShow.length, 3);
    const after = boardView(boardModel({ files: cases.empty }), { today: '2026-12-11' });
    assert.equal(after.emptyText, 'Two gatherings of about 12 people each: 19 small bottles without Refill Camp, 4 with it.');
    assert.equal(after.trips.fileNote, 'The file evidence/results.csv is not there yet.');
    assert.deepEqual(after.trips.stats.map((s) => s.value), ['0', '–', '–', '–']);
    assert.equal(after.gatherings.verdict, 'No gatherings counted yet.');
    assert.equal(after.trips.chart.bars.length, 0);
    assert.deepEqual(after.skipped, []);
  });

  it('few trips: "X of N" and "too few", never a percentage', () => {
    const v = boardView(boardModel({ files: partial }));
    const held = v.trips.stats.find((s) => s.id === 'held');
    assert.equal(held.value, '1 of 1');
    assert.ok(held.notes.includes('Too few trips for a percentage.'));
    assert.doesNotMatch(allText(held).join(' '), /\d+% of trips/);
    assert.equal(v.empty, false);
  });

  it('every number says how many rows it came from', () => {
    const v = boardView(boardModel({ files: EXAMPLE_FILES }));
    // Said once per section; a number built from fewer rows says "x of total".
    assert.equal(v.trips.from, 'Rows used: 4');
    assert.match(v.trips.chart.from, /^Rows used: 4 of 5$/);
    assert.equal(v.gatherings.from, 'Rows used: 2');
    assert.equal(v.appTests.from, 'Rows used: 4');
    assert.deepEqual(v.trips.stats.find((s) => s.id === 'avoided').notes, ['Rows used: 3 of 4']);
    assert.ok(v.trips.stats.every((stat) => !stat.notes.includes('Rows used: 4')), 'not repeated on every number');
  });

  it('the example data shows each part (and says it is an estimate where it is)', () => {
    const v = boardView(boardModel({ files: EXAMPLE_FILES }));
    assert.deepEqual(v.trips.stats.map((s) => s.value), ['4', '2 of 4', '52', '55% fewer']);
    assert.match(v.trips.stats[2].label, /estimate/);
    assert.equal(v.gatherings.verdict, 'Held in our only pair (early evidence). One pair is not proof.');
    assert.deepEqual(v.gatherings.pairs[0].head, ['Gathering', 'Normal (EX-G1)', 'With jugs (EX-G2)']);
    assert.deepEqual(v.gatherings.pairs[0].rows, [
      ['People', '24', '22'], ['Water bottles', '31', '9'], ['Per person', '1.29', '0.41'],
      ['Change', '–', '68% fewer'], ['Held?', '–', 'Yes'],
    ]);
    assert.equal(v.appTests.rows[0].value, '3 of 4 alone');
    assert.match(v.trips.comparison, /Comparison families \(no app\) are not counted above: 1/);
  });

  it('broken rows are listed with where they came from and why', () => {
    const v = boardView(boardModel({ files: broken }));
    assert.ok(v.skipped.includes('evidence/results.csv, line 2 (RC-DEMO): the same code is in an earlier row, which is the one that counts'));
    assert.ok(v.skipped.includes('evidence/results.csv, line 3 (RC-X): it has 2 cells, but rows from the app have 27, 30, 34'));
    assert.ok(v.skipped.includes('evidence/results.csv, line 1 (RC-BAD): change_pct is not a number'));
    assert.ok(v.skipped.includes('evidence/gathering-results.csv, line 2 (G-01): people must be 1 or more'));
    assert.ok(v.skipped.includes('evidence/results.csv, line 4: a quote mark is opened but never closed'));
    // A rise of 400% is drawn cut at 100%, and the words keep the real number.
    const big = v.trips.chart.bars.find((b) => b.code === 'RC-BIG');
    assert.deepEqual([big.pct, big.cut, big.valueText], [100, true, '400% more']);
    // G-03/G-04: not fair for three reasons, and 0 bottles at the normal one.
    const g = v.gatherings.pairs.find((p) => p.head[1] === 'Normal (G-03)');
    const lonely = v.gatherings.pairs.find((p) => p.head[2] === 'With jugs (G-02)');
    assert.match(lonely.notes[0], /^Waiting for its normal gathering/);
    assert.deepEqual(lonely.rows.map((r) => r[1]), ['–', '–', '–', '–', '–'], 'nothing made up for the missing gathering');
    assert.match(g.notes[0], /not the same kind of gathering, the numbers of people differ by more than a third, the team marked it "not a fair pair"/);
    assert.equal(g.rows[4][2], 'Could not be tested: 0 water bottles at the normal gathering');
    assert.equal(v.gatherings.verdict, 'Could not be tested yet.');
  });

  it('in Arabic, codes keep their order and never break at the dash', () => {
    inLanguage('ar', () => {
      const v = boardView(boardModel({ files: EXAMPLE_FILES }));
      assert.equal(v.gatherings.pairs[0].head[2], 'مع الجالونات (\u2068EX-\u2060G2\u2069)');
    });
  });

  it('a trip counted from taps (not the rubbish) says so, in English and Arabic', () => {
    const data = files({ trips: [tripRecord({ trip_code: 'RC-TAP', count_source: 'counter', change_pct: '-60', claim_held: 'yes' })] });
    const v = boardView(boardModel({ files: data }));
    assert.deepEqual(v.trips.chart.bars[0].tags, ['from taps']);
    assert.ok(v.trips.stats[0].notes.includes('Counted from taps at camp: 1'));
    inLanguage('ar', () => {
      const ar = boardView(boardModel({ files: data }));
      assert.deepEqual(ar.trips.chart.bars[0].tags, ['من الضغطات']);
    });
  });

  it('change words', () => {
    assert.equal(changeText(-61), '61% fewer');
    assert.equal(changeText(12), '12% more');
    assert.equal(changeText(0), 'no change');
    assert.equal(changeText(null), '–');
    assert.equal(changeText(NaN), '–');
  });
});

// --- the feature and its data file ----------------------------------------------------------

describe('the board feature', () => {
  withBoardWords();

  it('is registered, opens before consent, and stays out of the menu until results exist', () => {
    assert.ok(FEATURES.includes(board));
    assert.deepEqual(board.screens.map((s) => [s.id, s.open]), [['board', true]]);
    assert.deepEqual(board.menuItems, []);
    assert.equal(pickScreen('board', { consent: false, trip: null, extraIds: ['board'], openIds: ['board'] }), 'board');
  });

  it(`${DATA_PATH} is up to date with the CSV files in evidence/ (if not: npm run board)`, { skip: !HAVE_EVIDENCE }, () => {
    const file = readFileSync(new URL(DATA_PATH, root), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(file, boardDataText(), `${DATA_PATH} is out of date. Run: npm run board`);
    assert.deepEqual(Object.keys(DATA).sort(), ['APP_TEST_FILE', 'GATHERING_FILE', 'TRIP_FILE']);
  });

  it('data.js holds only the columns the board needs (no notes, names or quotes)', () => {
    const allowed = { TRIP_FILE: TRIP_FIELDS, GATHERING_FILE: GATHERING_FIELDS, APP_TEST_FILE: APP_TEST_FIELDS };
    for (const [name, fields] of Object.entries(allowed)) {
      for (const record of DATA[name].records) assert.deepEqual(Object.keys(record.values), fields, name);
    }
  });

  it('the tool reads Windows files with a BOM, keeps only some columns, and turns notes into yes/no', { skip: !HAVE_EVIDENCE }, () => {
    const dir = mkdtempSync(join(tmpdir(), 'board-'));
    try {
      mkdirSync(join(dir, 'evidence'));
      const crlf = (lines) => `﻿${lines.join('\r\n')}\r\n`;
      const gHeader = readFileSync(new URL('evidence/gathering-results.csv', root), 'utf8').split(/\r?\n/)[0];
      const uHeader = readFileSync(new URL('evidence/usability-results.csv', root), 'utf8').split(/\r?\n/)[0];
      writeFileSync(join(dir, 'evidence/gathering-results.csv'), crlf([
        gHeader,
        'G-01,2026-12-11,baseline,majlis,20,3,0,30,12,G-02,"Hot, windy. Not a fair pair: another counter"',
        'G-02,2026-12-13,jugs,majlis,18,3,4,5,10,G-01,Same as before',
      ]));
      writeFileSync(join(dir, 'evidence/usability-results.csv'), crlf([
        uHeader,
        'U-06,2026-12-12,2.2.1,android,en,18-plus,spoken-yes,friend,dont-camp,done,40,help,90,done,20,done,60,done,30,5,yes,both,"Bigger, clearer buttons",none,"My secret quote"',
      ]));
      writeFileSync(join(dir, 'evidence/results.csv'), crlf([CSV_HEADER, DEMO_ROW]));
      const data = boardData(dir);
      assert.deepEqual(data.gatherings.records.map((r) => r.values.marked_not_fair), ['yes', 'no']);
      assert.equal(data.gatherings.records[1].line, 3);
      assert.deepEqual(data.appTests.records[0].values, { tester_id: 'U-06', task1_result: 'done', task2_result: 'help', task3_result: 'done', task4_result: 'done', task5_result: 'done' });
      assert.equal(data.trips.records[0].values.change_pct, '-77');
      const text = boardDataText(dir);
      assert.doesNotMatch(text, /secret|windy|counter|Bigger/);
      // And the board reads it like the real file.
      const v = boardView(boardModel({ files: data }));
      assert.equal(v.gatherings.pairs[0].notes[0], 'Not a fair pair, so not counted: the team marked it "not a fair pair".');

      // A renamed column stops the tool with a clear message.
      writeFileSync(join(dir, 'evidence/usability-results.csv'), 'tester,task1_result\n');
      assert.throws(() => boardData(dir), /usability-results\.csv: the first line has no column called tester_id/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('a header file row with more cells than names is refused (an unquoted comma)', () => {
    const { records, skipped } = recordsFromHeaderCsv('a,b\n1,2\n3,4,5\n', ['a', 'b']);
    assert.deepEqual(records.map((r) => r.values), [{ a: '1', b: '2' }]);
    assert.deepEqual(skipped.map((s) => [s.line, s.reason]), [[3, 'tooManyCells']]);
  });
});

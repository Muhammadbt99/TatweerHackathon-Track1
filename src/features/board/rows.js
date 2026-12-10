// Checking rows before the board counts them. Pure, so it can be tested.
//
// Every row comes in as a "record": { line, source, values: { column: text } }.
//   source  'file' (src/features/board/data.js, made from evidence/*.csv),
//           'pasted' (pasted on this phone) or 'example' (demo mode)
// A row the board can't trust is never counted. It goes in a `skipped`
// list with a reason, and the screen shows that list.
//
// Reasons are short codes ('badNumber', 'duplicate'...). The screen turns
// them into words, in English or Arabic.

import { CSV_COLUMNS } from '../../trip.js';
import { parseCsv } from './csv.js';

// --- family trips (evidence/results.csv and pasted rows) ----------------------

// The columns the board uses. tools/board-data.mjs keeps only these, so
// nothing else from the spreadsheet ends up in the app.
// (No dates: a spreadsheet may rewrite them, and the board doesn't show them.)
export const TRIP_FIELDS = ['trip_code', 'group', 'count_source', 'change_pct', 'bottles_avoided', 'claim_held'];

// How many cells a row from each app version has. New columns are always
// added at the end (see CSV_COLUMNS in src/trip.js), so every older row is
// the start of today's row:
//   27 = version 1.x (up to app_version)
//   30 = + camp_region, baseline_other_drinks, other_drinks_in_rubbish
//   34 = + the four litter columns (version 2.2)
// If a column is added later, today's 34-cell rows still count.
// Rows from before version 1 had a different order, so they are refused.
export const TRIP_ROW_LENGTHS = [...new Set([27, 30, 34, CSV_COLUMNS.length])];

const WHOLE = /^-?\d+$/;
const DECIMAL = /^\d+(\.\d+)?$/;

const clean = (text) => String(text ?? '').trim();

// Turns pasted text into trip records. Rows can come with or without the
// header line; a header that is not the app's own stops the rows under it
// from counting, because their columns may be in another order.
export function tripRecordsFromText(text, source = 'pasted') {
  const { rows, problems } = parseCsv(text);
  const records = [];
  const skipped = problems.map((p) => ({ source, line: p.line, code: '', reason: p.reason }));
  let headerOk = true;
  for (const { line, cells } of rows) {
    // Sheets pads short rows with empty cells: drop extra empty cells at the end.
    let trimmed = cells;
    while (trimmed.length > CSV_COLUMNS.length && trimmed[trimmed.length - 1].trim() === '') trimmed = trimmed.slice(0, -1);
    if (clean(trimmed[0]) === 'trip_code') {
      headerOk = TRIP_ROW_LENGTHS.includes(trimmed.length) && trimmed.every((name, i) => clean(name) === CSV_COLUMNS[i]);
      if (!headerOk) skipped.push({ source, line, code: '', reason: 'badHeader' });
      continue;
    }
    if (!headerOk) {
      skipped.push({ source, line, code: clean(trimmed[0]), reason: 'underBadHeader' });
    } else if (!TRIP_ROW_LENGTHS.includes(trimmed.length)) {
      skipped.push({ source, line, code: clean(trimmed[0]), reason: 'cellCount', cells: trimmed.length });
    } else {
      const values = {};
      for (const field of TRIP_FIELDS) values[field] = clean(trimmed[CSV_COLUMNS.indexOf(field)]);
      records.push({ source, line, values });
    }
  }
  return { records, skipped };
}

// Reads a CSV file whose first line names the columns (the gathering and
// app-test files), keeping only `fields`. The columns can be in any order.
// Returns { records, skipped, missing }: `missing` lists fields that are not
// in the header (tools/board-data.mjs stops if there are any).
export function recordsFromHeaderCsv(text, fields, source = 'file') {
  const { rows, problems } = parseCsv(text);
  const skipped = problems.map((p) => ({ source, line: p.line, code: '', reason: p.reason }));
  if (rows.length === 0) return { records: [], skipped, missing: [...fields] };
  const header = rows[0].cells.map(clean);
  const missing = fields.filter((field) => !header.includes(field));
  const records = [];
  for (const { line, cells } of rows.slice(1)) {
    // More cells than names: a comma in some text was not put in quotes, so
    // the cells after it may be in the wrong columns.
    if (cells.length > header.length) {
      skipped.push({ source, line, code: clean(cells[0]), reason: 'tooManyCells' });
      continue;
    }
    const values = Object.fromEntries(fields.map((field) => [field, clean(cells[header.indexOf(field)])]));
    records.push({ source, line, values });
  }
  return { records, skipped, missing };
}

// Checks one trip record. Returns null if it is fine, or the reason.
function tripProblem(v) {
  if (!v.trip_code) return { reason: 'noCode' };
  if (v.group !== 'app' && v.group !== 'comparison') return { reason: 'oneOf', column: 'group', allowed: ['app', 'comparison'] };
  for (const column of ['change_pct', 'bottles_avoided']) {
    if (v[column] && !WHOLE.test(v[column])) return { reason: 'badNumber', column };
  }
  // Where the bottle count came from: the rubbish at the end, or the taps.
  if (!['', 'rubbish', 'counter'].includes(v.count_source)) return { reason: 'oneOf', column: 'count_source', allowed: ['rubbish', 'counter'] };
  if (!['', 'yes', 'no'].includes(v.claim_held)) return { reason: 'oneOf', column: 'claim_held', allowed: ['yes', 'no'] };
  // The app writes claim_held only next to a change, and "yes" means at
  // least 50% fewer: change_pct is -50 or lower. If they disagree, one of
  // them was typed wrong, and we can't tell which.
  if (v.claim_held && !v.change_pct) return { reason: 'heldWithoutChange', column: 'claim_held' };
  if (v.claim_held && (v.claim_held === 'yes') !== (Number(v.change_pct) <= -50)) return { reason: 'heldDisagrees', column: 'claim_held' };
  return null;
}

const numberOrNull = (text) => (text === '' ? null : Number(text));

// Checks every trip record. Rows from the team's file come first, so if a
// pasted row has the same trip code, the file's row is the one that counts.
// Returns { trips, skipped, accepted }; each trip has numbers (or null),
// never text. `accepted` = the records that became trips.
export function checkTrips(records) {
  const trips = [];
  const skipped = [];
  const accepted = [];
  const seen = new Set();
  for (const record of records) {
    const v = record.values ?? {};
    const values = Object.fromEntries(TRIP_FIELDS.map((field) => [field, clean(v[field])]));
    const problem = tripProblem(values);
    if (problem) {
      skipped.push({ source: record.source, line: record.line, code: values.trip_code, ...problem });
      continue;
    }
    const key = values.trip_code.toUpperCase();
    if (seen.has(key)) {
      skipped.push({ source: record.source, line: record.line, code: values.trip_code, reason: 'duplicate' });
      continue;
    }
    seen.add(key);
    accepted.push(record);
    trips.push({
      source: record.source,
      code: values.trip_code,
      group: values.group,
      countSource: values.count_source || null,
      changePct: numberOrNull(values.change_pct),
      bottlesAvoided: numberOrNull(values.bottles_avoided),
      claimHeld: values.claim_held === '' ? null : values.claim_held === 'yes',
    });
  }
  return { trips, skipped, accepted };
}

// --- the gathering test (evidence/gathering-results.csv) -------------------------

// notes_without_names is free text, so it is not copied into the app. The
// tool turns it into one yes/no: did the team write "not a fair pair"?
export const GATHERING_FIELDS = [
  'test_id', 'type', 'place_type', 'people', 'hours', 'water_bottles_thrown', 'comparison_test_id', 'marked_not_fair',
];

export function checkGatherings(records) {
  const gatherings = [];
  const skipped = [];
  const seen = new Set();
  for (const record of records) {
    const v = Object.fromEntries(GATHERING_FIELDS.map((field) => [field, clean(record.values?.[field])]));
    let problem = null;
    if (!v.test_id) problem = { reason: 'noCode' };
    else if (v.type !== 'baseline' && v.type !== 'jugs') problem = { reason: 'oneOf', column: 'type', allowed: ['baseline', 'jugs'] };
    else if (!v.people) problem = { reason: 'missing', column: 'people' };
    else if (!/^\d+$/.test(v.people)) problem = { reason: 'badNumber', column: 'people' };
    else if (Number(v.people) < 1) problem = { reason: 'notPositive', column: 'people' };
    else if (!/^\d+$/.test(v.water_bottles_thrown)) problem = { reason: v.water_bottles_thrown ? 'badNumber' : 'missing', column: 'water_bottles_thrown' };
    else if (v.hours && !DECIMAL.test(v.hours)) problem = { reason: 'badNumber', column: 'hours' };
    else if (seen.has(v.test_id)) problem = { reason: 'duplicate' };
    if (problem) {
      skipped.push({ source: record.source, line: record.line, code: v.test_id, ...problem });
      continue;
    }
    seen.add(v.test_id);
    gatherings.push({
      source: record.source,
      id: v.test_id,
      type: v.type,
      placeType: v.place_type,
      people: Number(v.people),
      hours: v.hours === '' ? null : Number(v.hours),
      bottles: Number(v.water_bottles_thrown),
      partnerId: v.comparison_test_id,
      markedNotFair: v.marked_not_fair === 'yes',
    });
  }
  return { gatherings, skipped };
}

// --- the app test (evidence/usability-results.csv) --------------------------------

export const TASK_COUNT = 5;
const TASK_FIELDS = Array.from({ length: TASK_COUNT }, (_, i) => `task${i + 1}_result`);
// Only these columns are copied: no quotes, ages or other words from testers.
export const APP_TEST_FIELDS = ['tester_id', ...TASK_FIELDS];
const TASK_RESULTS = ['done', 'help', 'not-done'];

export function checkAppTests(records) {
  const testers = [];
  const skipped = [];
  const seen = new Set();
  for (const record of records) {
    const v = Object.fromEntries(APP_TEST_FIELDS.map((field) => [field, clean(record.values?.[field])]));
    let problem = null;
    if (!v.tester_id) problem = { reason: 'noCode' };
    else if (seen.has(v.tester_id)) problem = { reason: 'duplicate' };
    else {
      const bad = TASK_FIELDS.find((field) => v[field] && !TASK_RESULTS.includes(v[field]));
      if (bad) problem = { reason: 'oneOf', column: bad, allowed: TASK_RESULTS };
    }
    if (problem) {
      skipped.push({ source: record.source, line: record.line, code: v.tester_id, ...problem });
      continue;
    }
    seen.add(v.tester_id);
    // null = this task was not recorded for this tester.
    testers.push({ source: record.source, id: v.tester_id, tasks: TASK_FIELDS.map((field) => v[field] || null) });
  }
  return { testers, skipped };
}

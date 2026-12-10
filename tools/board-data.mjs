// Makes src/features/board/data.js (the rows the "Team results" board
// shows) from the CSV files in evidence/. The app never goes online, so the
// rows have to be inside the app as a JavaScript file.
//
//   npm run board                       update data.js
//   node tools/board-data.mjs --check   only check (the tests do this too)
//
// Run it every time a CSV file in evidence/ changes, then "npm test".
// ("npm run precache" is not needed: data.js is already in the offline list.)
//
// Only the columns the board needs are copied (see src/features/board/rows.js).
// Free text (notes, testers' words) never goes into the app: the gathering
// notes only become "marked not a fair pair: yes or no".

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import {
  tripRecordsFromText, recordsFromHeaderCsv, GATHERING_FIELDS, APP_TEST_FIELDS,
} from '../src/features/board/rows.js';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const DATA_PATH = 'src/features/board/data.js';

export const FILES = {
  trips: 'evidence/results.csv', // made by copying results-template.csv
  gatherings: 'evidence/gathering-results.csv',
  appTests: 'evidence/usability-results.csv',
};

// The words the team writes in the notes to take a pair out of the verdict
// (evidence/gathering-test.md, "What makes a pair fair").
const NOT_FAIR = /not a fair pair/i;

function readCsv(root, path) {
  const full = join(root, path);
  if (!existsSync(full)) return null;
  // Same text on every computer: no BOM, and \n line ends (Windows gives \r\n).
  return readFileSync(full, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
}

function fromHeader(root, path, fields) {
  const text = readCsv(root, path);
  if (text === null) throw new Error(`${path} is missing`);
  const { records, skipped, missing } = recordsFromHeaderCsv(text, fields);
  if (missing.length > 0) throw new Error(`${path}: the first line has no column called ${missing.join(', ')}`);
  return { file: path, found: true, records, skipped };
}

// The three files, read and cut down to what the board needs.
export function boardData(root = ROOT) {
  const tripText = readCsv(root, FILES.trips);
  const trips = tripText === null
    ? { file: FILES.trips, found: false, records: [], skipped: [] }
    : { file: FILES.trips, found: true, ...tripRecordsFromText(tripText, 'file') };

  const raw = fromHeader(root, FILES.gatherings, [...GATHERING_FIELDS.filter((f) => f !== 'marked_not_fair'), 'notes_without_names']);
  const gatherings = {
    ...raw,
    records: raw.records.map(({ source, line, values }) => {
      const { notes_without_names: notes, ...rest } = values;
      return { source, line, values: { ...rest, marked_not_fair: NOT_FAIR.test(notes) ? 'yes' : 'no' } };
    }),
  };

  const appTests = fromHeader(root, FILES.appTests, APP_TEST_FIELDS);
  return { trips, gatherings, appTests };
}

// One record per line, so a change to one CSV row is one changed line here.
function fileBlock(name, data) {
  const list = (items) => (items.length === 0 ? '[]' : `[\n${items.map((item) => `    ${JSON.stringify(item)},`).join('\n')}\n  ]`);
  return [
    `export const ${name} = {`,
    `  file: ${JSON.stringify(data.file)},`,
    `  found: ${data.found},`,
    `  records: ${list(data.records)},`,
    `  skipped: ${list(data.skipped)},`,
    '};',
  ].join('\n');
}

export function boardDataText(root = ROOT) {
  const { trips, gatherings, appTests } = boardData(root);
  return [
    '// Made by "npm run board" (tools/board-data.mjs) from the CSV files in evidence/.',
    '// Do not edit by hand: change the CSV files, then run "npm run board".',
    '// Only the columns the board needs are here; no names, notes or quotes.',
    '',
    fileBlock('TRIP_FILE', trips),
    '',
    fileBlock('GATHERING_FILE', gatherings),
    '',
    fileBlock('APP_TEST_FILE', appTests),
    '',
  ].join('\n');
}

// Run from the command line.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const path = join(ROOT, DATA_PATH);
  let after;
  try {
    after = boardDataText();
  } catch (err) {
    console.error(`Could not make the board's data: ${err.message}`);
    process.exit(1);
  }
  const before = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : '';
  if (process.argv.includes('--check')) {
    if (before !== after) {
      console.error(`${DATA_PATH} is out of date. Run: npm run board`);
      process.exit(1);
    }
    console.log(`${DATA_PATH} is up to date.`);
  } else {
    writeFileSync(path, after);
    const { trips, gatherings, appTests } = boardData();
    const line = (d) => `${d.file}: ${d.found ? `${d.records.length} rows, ${d.skipped.length} skipped` : 'not there yet'}`;
    console.log([line(trips), line(gatherings), line(appTests)].join('\n'));
    console.log(DATA_PATH, before === after ? '(no change)' : '(updated)');
  }
}

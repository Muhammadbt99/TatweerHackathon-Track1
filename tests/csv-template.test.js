import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CSV_HEADER } from '../src/trip.js';

// The team pastes "Copy as a spreadsheet row" lines under this header,
// so the app's columns and the template must always match.
test('the first line of evidence/results-template.csv equals CSV_HEADER', () => {
  const file = readFileSync(new URL('../evidence/results-template.csv', import.meta.url), 'utf8');
  const firstLine = file.replace(/^﻿/, '').split(/\r?\n/)[0];
  assert.equal(firstLine, CSV_HEADER);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CSV_HEADER } from '../src/trip.js';

// The team pastes "Copy as a spreadsheet row" lines under this header,
// so the app's columns and the template must always match.
// The evidence files stay on the team's computers (not on GitHub), so skip without them.
const TEMPLATE = new URL('../evidence/results-template.csv', import.meta.url);
test('the first line of evidence/results-template.csv equals CSV_HEADER', { skip: !existsSync(TEMPLATE) }, () => {
  const file = readFileSync(new URL('../evidence/results-template.csv', import.meta.url), 'utf8');
  const firstLine = file.replace(/^﻿/, '').split(/\r?\n/)[0];
  assert.equal(firstLine, CSV_HEADER);
});

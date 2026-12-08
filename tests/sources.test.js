// Checks on the Sources screen's groups: every number shows exactly once,
// and every group heading has words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSTANTS } from '../src/constants.js';
import { SOURCE_GROUPS, groupedConstantKeys } from '../src/screens/sources.js';
import en from '../src/lang/en.js';

test('every figure in constants.js is in exactly one group on the Sources screen', () => {
  const shown = groupedConstantKeys().flatMap((g) => g.keys);
  assert.deepEqual([...shown].sort(), Object.keys(CONSTANTS).sort());
  assert.equal(new Set(shown).size, shown.length, 'a figure is shown twice');
});

test('a new figure that is not in a group still shows, under "More numbers"', () => {
  const groups = groupedConstantKeys([...Object.keys(CONSTANTS), 'newFigure']);
  assert.deepEqual(groups.at(-1), { id: 'other', keys: ['newFigure'] });
});

test('every Sources group has a heading in English', () => {
  for (const id of [...SOURCE_GROUPS.map((g) => g.id), 'other', 'features']) {
    assert.ok(`sources.group.${id}` in en, `missing sources.group.${id}`);
  }
});

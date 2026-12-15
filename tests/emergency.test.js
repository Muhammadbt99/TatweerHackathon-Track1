// The emergency numbers page (src/features/emergency/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NUMBERS, SOURCE } from '../src/features/emergency/numbers.js';
import emergency from '../src/features/emergency/index.js';
import en from '../src/features/emergency/strings.en.js';
import ar from '../src/features/emergency/strings.ar.js';
import { FEATURES } from '../src/features/registry.js';

test('the UAE emergency numbers, as the source lists them', () => {
  const byId = Object.fromEntries(NUMBERS.map((n) => [n.id, n.dial]));
  assert.deepEqual(byId, { police: '999', ambulance: '998', fire: '997', rescue: '995', coastguard: '996', roadside: '80072233' });
  for (const n of NUMBERS) assert.match(n.dial, /^\d+$/, `${n.id}: the phone dials digits only`);
  for (const n of NUMBERS) assert.equal(n.shown.replace(/ /g, ''), n.dial, `${n.id}: shown and dialled are the same number`);
});

test('every number comes from the source, which is dated', () => {
  assert.match(SOURCE.url, /^https:\/\/gulfnews\.com\//);
  assert.match(SOURCE.checked, /^\d{4}-\d{2}-\d{2}$/);
  const where = emergency.sources[0].where;
  for (const n of NUMBERS) assert.ok(where.includes(n.shown), `${n.shown} is quoted from the source`);
});

test('registered, opens before consent, in the menu and on the Camp tab', () => {
  assert.ok(FEATURES.includes(emergency));
  assert.deepEqual(emergency.screens.map((s) => [s.id, s.open, s.time]), [['emergency', true, 'night']]);
  assert.equal(emergency.menuItems[0].screen, 'emergency');
  assert.equal(emergency.campWidgets.length, 1);
});

test('English and Arabic have the same keys, and the Arabic has no English letters', () => {
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const n of NUMBERS) assert.ok(`emergency.${n.id}` in en, `${n.id} has a name`);
  for (const [key, text] of Object.entries(ar)) {
    assert.equal(text.replace(/\{\w+\}/g, '').match(/[A-Za-z]+/g), null, `${key} has English`);
  }
});

test('a tap only asks the phone to call: nothing is saved or sent', () => {
  const code = readFileSync(new URL('../src/features/emergency/index.js', import.meta.url), 'utf8');
  assert.match(code, /href: `tel:\$\{n\.dial\}`/);
  assert.doesNotMatch(code, /fetch\(|localStorage|ctx\.keys|sendBeacon/);
});

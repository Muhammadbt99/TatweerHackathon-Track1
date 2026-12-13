// Checks on working offline: far-off estimates are kept on the phone (only
// the newest few), and every new offline word exists in both languages.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { savedUsual, rememberUsual, usualIsFresh, USUAL_KEEP } from '../src/features/weather/history.js';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';
import wen from '../src/features/weather/strings.en.js';
import war from '../src/features/weather/strings.ar.js';

const days = [{ date: '2027-01-20', maxC: 25, lowC: 21, highC: 28, gustKmh: 20 }];

describe('far-off estimates kept on the phone', () => {
  test('saved, then found again by town, first day and length', () => {
    const saved = rememberUsual(null, 'liwa|2027-01-20|2', { days, kind: 'model' }, new Date('2026-12-13T10:00:00Z'));
    assert.deepEqual(savedUsual(saved, 'liwa|2027-01-20|2'), { days, kind: 'model', savedAt: '2026-12-13T10:00:00.000Z' });
    assert.equal(savedUsual(saved, 'liwa|2027-01-21|2'), null);
  });
  test(`only the newest ${USUAL_KEEP} are kept`, () => {
    let saved = null;
    for (let i = 0; i < USUAL_KEEP + 3; i++) {
      saved = rememberUsual(saved, `k${i}`, { days, kind: 'past' }, new Date(Date.UTC(2026, 11, 1, i)));
    }
    assert.equal(Object.keys(saved).length, USUAL_KEEP);
    assert.equal(savedUsual(saved, 'k0'), null);
    assert.ok(savedUsual(saved, `k${USUAL_KEEP + 2}`));
  });
  test('broken saved data is ignored, never shown', () => {
    assert.equal(savedUsual({ k: { days: 'x', kind: 'model', savedAt: 'y' } }, 'k'), null);
    assert.equal(savedUsual('nonsense', 'k'), null);
  });
  test('young for a day, then asked again when there is signal', () => {
    const entry = { savedAt: '2026-12-13T10:00:00.000Z' };
    assert.equal(usualIsFresh(entry, new Date('2026-12-13T20:00:00Z')), true);
    assert.equal(usualIsFresh(entry, new Date('2026-12-14T11:00:00Z')), false);
  });
});

describe('offline words and wiring', () => {
  test('the offline strip and the old-weather notes exist in both languages', () => {
    for (const words of [en, ar]) assert.ok(words['offline.bar']);
    for (const words of [wen, war]) for (const key of ['weather.oldOffline', 'weather.oldSaved']) assert.ok(words[key], key);
  });
  test('the strip listens for signal coming and going, and the weather asks again when it is back', () => {
    const shell = readFileSync(new URL('../src/ui/shell.js', import.meta.url), 'utf8');
    assert.match(shell, /addEventListener\(CONNECTION_EVENT, showConnection\)/);
    const weather = readFileSync(new URL('../src/features/weather/index.js', import.meta.url), 'utf8');
    assert.match(weather, /addEventListener\(CONNECTION_EVENT[\s\S]{0,400}fetchAll\(\)/);
  });
});

describe('the real internet check', async () => {
  const { checkNow, isOnline } = await import('../src/ui/connection.js');
  test('an answer from our website means online; no answer means offline', async () => {
    assert.equal(await checkNow(async () => { throw new TypeError('Failed to fetch'); }), false);
    assert.equal(isOnline(), false);
    assert.equal(await checkNow(async () => ({ ok: true })), true);
    assert.equal(isOnline(), true);
  });
  test('it only asks with HEAD, for our own small file, never from the saved copy', async () => {
    let asked;
    await checkNow(async (url, options) => { asked = { url, options }; return { ok: true }; });
    assert.match(asked.url, /^manifest\.webmanifest\?check=\d+$/);
    assert.equal(asked.options.method, 'HEAD');
    assert.equal(asked.options.cache, 'no-store');
  });
});

describe('more places', async () => {
  const { hasAllTowns, TOWNS } = await import('../src/features/weather/forecast.js');
  test('a forecast saved before the new places were added is asked for again', () => {
    const old = { towns: Object.fromEntries(['liwa', 'madinat-zayed', 'ruwais', 'mirfa', 'sila', 'al-dhafra'].map((id) => [id, []])) };
    assert.equal(hasAllTowns(old), false);
    assert.equal(hasAllTowns({ towns: Object.fromEntries(TOWNS.map((town) => [town.id, []])) }), true);
  });
});

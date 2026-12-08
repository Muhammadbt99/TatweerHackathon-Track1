import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS, t, formatNumber, formatMoney, formatDate } from '../src/strings.js';
import { CONSTANTS } from '../src/constants.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const en = STRINGS.en;

test('every data-s key in index.html exists in strings.js', () => {
  const html = read('index.html').replace(/<!--[\s\S]*?-->/g, ''); // skip comments
  const keys = [...html.matchAll(/data-s(?:-aria-label)?="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(keys.length > 50, 'expected many keys in index.html');
  for (const key of keys) assert.ok(key in en, `missing string: ${key}`);
});

test('every t("...") key used in the JavaScript exists in strings.js', () => {
  const files = ['app.js', 'src/plan.js', 'src/trip.js', 'src/store.js'];
  for (const file of files) {
    const code = read(file);
    for (const m of code.matchAll(/\bt\('([a-zA-Z0-9.\-]+)'/g)) {
      assert.ok(m[1] in en, `${file} uses missing string: ${m[1]}`);
    }
  }
});

test('every constant has a label, value, cite and note string', () => {
  for (const key of Object.keys(CONSTANTS)) {
    for (const part of ['label', 'value', 'cite', 'note']) {
      assert.ok(`const.${key}.${part}` in en, `missing const.${key}.${part}`);
    }
    assert.ok(`sources.basis.${CONSTANTS[key].basis}` in en, `missing basis text for ${key}`);
  }
});

test('every sureness choice has share text', () => {
  for (const value of ['counted', 'good-guess', 'rough-guess']) assert.ok(`sureness.${value}` in en);
});

test('no string is empty', () => {
  for (const [key, value] of Object.entries(en)) {
    assert.equal(typeof value, 'string', key);
    assert.ok(value.trim().length > 0, `empty string: ${key}`);
  }
});

test('t() fills in placeholders and shows unknown keys as the key', () => {
  assert.equal(t('plan.bottles', { n: 48, ml: 500 }), 'That would be 48 small 500 ml bottles.');
  assert.equal(t('no.such.key'), 'no.such.key');
});

test('number, money and date formatting never shows NaN', () => {
  assert.equal(formatNumber(70.4), '70.4');
  assert.equal(formatNumber(1.255, 2), '1.26');
  assert.equal(formatNumber(NaN), 'not entered');
  assert.equal(formatNumber(null), 'not entered');
  assert.equal(formatMoney(23.1), '23.10');
  assert.equal(formatMoney(Infinity), 'not entered');
  assert.equal(formatDate('2026-12-08'), '8 Dec 2026');
  assert.equal(formatDate('junk'), 'not entered');
});

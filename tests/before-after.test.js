// The camp spot before and after (arrival and leaving photos) and "your
// own answer" on the Result tab (src/features/leave/record.js,
// camp-photos.js and own-answer.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_PHOTOS, MAX_WOULD_HAVE, readRecord, withRecord, ownAvoided,
} from '../src/features/leave/record.js';
import { pairLayout, coverCrop, PAIR_WIDTH, PAIR_HEIGHT, SHOTS } from '../src/features/leave/camp-photos.js';
import en from '../src/features/leave/strings.en.js';
import ar from '../src/features/leave/strings.ar.js';

const PHOTO = 'data:image/jpeg;base64,AAAA';

test('the arrival photo is saved next to the leaving photo, and each can change alone', () => {
  let saved = withRecord(null, 'RC-1', { arrival: PHOTO, arrivalAt: '2026-12-01T08:00:00Z' });
  assert.equal(readRecord(saved, 'RC-1').arrival, PHOTO);
  assert.equal(readRecord(saved, 'RC-1').photo, null);
  saved = withRecord(saved, 'RC-1', { photo: PHOTO, photoAt: '2026-12-02T16:00:00Z' });
  const r = readRecord(saved, 'RC-1');
  assert.equal(r.arrival, PHOTO, 'the arrival photo stays');
  assert.equal(r.photo, PHOTO);
  assert.equal(r.arrivalAt, '2026-12-01T08:00:00Z');
});

test('only a small JPEG made on the phone is kept as an arrival photo', () => {
  const saved = withRecord(null, 'RC-1', { arrival: 'https://example.com/x.jpg', arrivalAt: '2026-12-01T10:00:00Z' });
  assert.equal(readRecord(saved, 'RC-1').arrival, null);
  assert.equal(readRecord(saved, 'RC-1').arrivalAt, null);
});

test(`only the newest ${MAX_PHOTOS} trips keep their photos, counting arrival photos too`, () => {
  let saved = null;
  for (let i = 0; i < MAX_PHOTOS + 2; i += 1) {
    const day = String(i + 1).padStart(2, '0');
    saved = withRecord(saved, `RC-${i}`, { arrival: PHOTO, arrivalAt: `2026-12-${day}T08:00:00Z`, wouldHave: 10 });
  }
  const kept = Object.keys(saved.trips).filter((c) => saved.trips[c].arrival);
  assert.equal(kept.length, MAX_PHOTOS);
  assert.equal(readRecord(saved, 'RC-0').arrival, null, 'the oldest went');
  assert.equal(readRecord(saved, 'RC-0').wouldHave, 10, 'but its answer stays');
});

test('the own answer is a whole number from 0 to the most, or nothing', () => {
  for (const [given, kept] of [[24, 24], [0, 0], [MAX_WOULD_HAVE, MAX_WOULD_HAVE], [MAX_WOULD_HAVE + 1, null], [-1, null], [2.5, null], ['24', null], [null, null]]) {
    assert.equal(readRecord(withRecord(null, 'RC-1', { wouldHave: given }), 'RC-1').wouldHave, kept, `given ${given}`);
  }
});

test('bottles avoided by your own answer: what you would have opened, minus what you used', () => {
  assert.equal(ownAvoided(30, 8), 22);
  assert.equal(ownAvoided(5, 8), 0, 'never below 0');
  assert.equal(ownAvoided(30, null), null, 'no count yet');
  assert.equal(ownAvoided(null, 8), null, 'no answer yet');
});

test('the before and after picture: a title, then two photos side by side, inside the picture', () => {
  const L = pairLayout();
  assert.equal(L.photos.length, 2);
  for (const b of L.photos) {
    assert.ok(b.x >= 0 && b.y > L.titleY && b.x + b.w <= PAIR_WIDTH && b.y + b.h <= PAIR_HEIGHT, 'inside, under the title');
    assert.ok(b.labelY > b.y + b.h && b.labelY < L.footerY, 'label under the photo, above the footer');
    assert.equal(Math.round(b.h / b.w * 3), 4, '3 by 4, like a phone photo');
  }
  assert.ok(L.photos[1].x >= L.photos[0].x + L.photos[0].w, 'side by side, not overlapping');
  assert.equal(L.photos[0].y, L.photos[1].y);
});

test('a photo is cut from its middle to fill its box, keeping its shape', () => {
  const c = coverCrop(1000, 500, 500, 500); // wide photo, square box
  assert.deepEqual(c, { sx: 250, sy: 0, sw: 500, sh: 500 });
  const d = coverCrop(400, 800, 400, 200); // tall photo, wide box
  assert.deepEqual(d, { sx: 0, sy: 300, sw: 400, sh: 200 });
});

test('the leaving photo keeps the page ids it had before', () => {
  assert.equal(SHOTS.leaving.id, 'leave-photo');
  assert.equal(SHOTS.leaving.field, 'photo');
  assert.equal(SHOTS.arrival.field, 'arrival');
});

test('every new word is in English and Arabic', () => {
  const keys = Object.keys(en).filter((k) => /^leave\.(arrive|pair|own)\.|^leave\.photo\.(same|arrived|left)$/.test(k));
  assert.ok(keys.length >= 20);
  for (const v of ['{n}', '{would}', '{used}']) assert.ok(en['leave.own.result'].includes(v));
  for (const k of keys) assert.ok(ar[k], `Arabic for ${k}`);
  for (const k of ['leave.own.result']) for (const v of ['{n}', '{would}', '{used}']) assert.ok(ar[k].includes(v), `${k} has ${v}`);
});

// --- strong wind today (src/features/leave/wind.js) ---
import { windToday, campTown } from '../src/features/leave/wind.js';

const forecast = (gust) => ({
  fetchedAt: '2026-12-17T05:00:00Z',
  towns: { liwa: [{ date: '2026-12-17', maxC: 25, gustKmh: gust }, { date: '2026-12-18', maxC: 25, gustKmh: 80 }] },
});

test('the wind card shows only on a day at or over the 50 km/h line', () => {
  assert.equal(windToday(forecast(55), 'liwa', '2026-12-17'), 55);
  assert.equal(windToday(forecast(49.6), 'liwa', '2026-12-17'), 49.6, '50 on screen counts');
  assert.equal(windToday(forecast(49.4), 'liwa', '2026-12-17'), null);
  assert.equal(windToday(forecast(null), 'liwa', '2026-12-17'), null, 'unknown gust: no card');
  assert.equal(windToday(forecast(30), 'liwa', '2026-12-19'), null, 'today not in the forecast');
  assert.equal(windToday(forecast(30), 'liwa', '2026-12-18'), 80, 'it reads today, not the first day');
});

test('no forecast or no town: no wind card, and no guessing', () => {
  assert.equal(windToday(null, 'liwa', '2026-12-17'), null);
  assert.equal(windToday(forecast(60), null, '2026-12-17'), null);
  assert.equal(windToday(forecast(60), 'ruwais', '2026-12-17'), null);
});

test('the town: the one picked in the weather box, else the usual camping area', () => {
  assert.equal(campTown({ town: 'ruwais', start: '2026-12-17' }, null), 'ruwais');
  assert.equal(campTown(null, { baseline: { campRegion: 'liwa' } }), 'liwa');
  assert.equal(campTown(null, { baseline: { campRegion: 'dubai' } }), null);
  assert.equal(campTown({ town: 'nowhere', start: '2026-12-17' }, null), null);
});

// --- rubbish shares always add up to 100 (src/litter.js) ---
import { wholeShares, litterParts } from '../src/litter.js';

test('rubbish shares are whole numbers that add up to exactly 100', () => {
  assert.deepEqual(wholeShares([{ count: 6 }, { count: 1 }, { count: 1 }]), [75, 13, 12]);
  assert.deepEqual(wholeShares([{ count: 1 }, { count: 1 }, { count: 1 }]), [34, 33, 33]);
  for (const counts of [[3, 3, 1], [7, 2, 2, 1], [1], [5, 5]]) {
    const sum = wholeShares(counts.map((count) => ({ count }))).reduce((a, b) => a + b, 0);
    assert.equal(sum, 100, `counts ${counts}`);
  }
  assert.deepEqual(litterParts({ waterBottles: 6, bags: 1, foodPacks: 1 }).map((p) => p.pct), [75, 13, 12]);
});

// --- phone numbers and emails in comments (src/contact.js) ---
import { hasContact } from '../src/contact.js';

test('comments with a phone number or email are spotted, plain ones are not', () => {
  for (const text of ['call 050 123 4567', '+971501234567', 'رقمي ٠٥٠١٢٣٤٥٦٧', 'mail me a@b.com', '050-123\n4567']) {
    assert.equal(hasContact(text), true, text);
  }
  for (const text of ['', 'We used 3 jugs over 2 days', 'Great trip, 12 bottles', 'الرحلة كانت جميلة']) {
    assert.equal(hasContact(text), false, text);
  }
});

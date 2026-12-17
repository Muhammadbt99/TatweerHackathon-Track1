// "Leave it clean" photo, where to drop the bags, and the badges a trip earns
// (src/features/leave/record.js, photo.js and the words in strings.*.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SAVED_KEY, MAX_PHOTOS, readRecord, withRecord, loadRecord, saveRecord, tripBadges, BADGES,
} from '../src/features/leave/record.js';
import { fitSize, MAX_SIDE } from '../src/features/leave/photo.js';
import { ITEMS, SOURCES } from '../src/features/leave/leave.js';
import en from '../src/features/leave/strings.en.js';
import ar from '../src/features/leave/strings.ar.js';
import { createKeyStore } from '../src/ui/storage.js';

const PHOTO = 'data:image/jpeg;base64,AAAA';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    key: (i) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  };
}

test('a trip with nothing saved has nothing done and no photo', () => {
  assert.deepEqual(readRecord(null, 'RC-1'), {
    checkDone: false, bagsHome: false, photo: null, photoAt: null, arrival: null, arrivalAt: null, wouldHave: null,
  });
  assert.deepEqual(readRecord({ trips: { 'RC-1': 'junk' } }, 'RC-1').photo, null);
  assert.deepEqual(readRecord({ trips: [] }, 'RC-1').checkDone, false);
  assert.equal(readRecord({ trips: { 'RC-1': { checkDone: true } } }, null).checkDone, false, 'no trip code, nothing');
});

test('each trip keeps its own record, so old trips keep theirs', () => {
  let saved = withRecord(null, 'RC-1', { checkDone: true, photo: PHOTO, photoAt: '2026-12-01T10:00:00Z' });
  saved = withRecord(saved, 'RC-2', { bagsHome: true });
  assert.equal(readRecord(saved, 'RC-1').checkDone, true);
  assert.equal(readRecord(saved, 'RC-1').photo, PHOTO);
  assert.equal(readRecord(saved, 'RC-2').bagsHome, true);
  assert.equal(readRecord(saved, 'RC-2').checkDone, false);
  // A later change keeps the rest of that trip's record.
  saved = withRecord(saved, 'RC-1', { bagsHome: true });
  assert.equal(readRecord(saved, 'RC-1').photo, PHOTO);
});

test('only a small JPEG made on the phone is kept as a photo', () => {
  const saved = withRecord(null, 'RC-1', { photo: 'https://example.com/x.jpg', photoAt: '2026-12-01T10:00:00Z' });
  assert.equal(readRecord(saved, 'RC-1').photo, null);
  assert.equal(readRecord(saved, 'RC-1').photoAt, null);
});

test(`only the newest ${MAX_PHOTOS} photos are kept, so the phone never fills up`, () => {
  let saved = null;
  for (let i = 0; i < MAX_PHOTOS + 3; i += 1) {
    saved = withRecord(saved, `RC-${i}`, { photo: PHOTO, photoAt: `2026-12-${String(i + 1).padStart(2, '0')}T10:00:00Z`, checkDone: true });
  }
  const kept = Object.keys(saved.trips).filter((c) => saved.trips[c].photo);
  assert.equal(kept.length, MAX_PHOTOS);
  assert.equal(readRecord(saved, 'RC-0').photo, null, 'the oldest photo went');
  assert.equal(readRecord(saved, 'RC-0').checkDone, true, 'but the rest of that trip stays');
  assert.equal(readRecord(saved, `RC-${MAX_PHOTOS + 2}`).photo, PHOTO);
});

test('saved on the phone under "camps", and example mode never writes', () => {
  const storage = memoryStorage();
  const keys = createKeyStore({ storage });
  assert.equal(saveRecord(keys, 'RC-1', { checkDone: true }), true);
  assert.equal(loadRecord(keys, 'RC-1').checkDone, true);
  assert.ok(storage.getItem(`refillcamp.${SAVED_KEY}`));
  assert.equal(saveRecord(keys, null, { checkDone: true }), false, 'no trip, nothing saved');

  const demoStorage = memoryStorage();
  const demo = createKeyStore({ demo: true, storage: demoStorage });
  saveRecord(demo, 'RC-1', { checkDone: true });
  assert.equal(demoStorage.length, 0);
});

test('badges: fewer bottles, the 50% goal, every bag home, camp left clean', () => {
  assert.deepEqual(BADGES, ['fewer', 'goal', 'bags', 'clean']);
  const all = tripBadges({ changePct: -60, claimHeld: true }, { bagsHome: true, checkDone: true });
  assert.deepEqual(all, ['fewer', 'goal', 'bags', 'clean']);
  assert.deepEqual(tripBadges({ changePct: -20, claimHeld: false }, null), ['fewer']);
  assert.deepEqual(tripBadges({ changePct: 0, claimHeld: false }, null), [], 'the same is not fewer');
  assert.deepEqual(tripBadges({ changePct: 15, claimHeld: false }, { bagsHome: true }), ['bags']);
  assert.deepEqual(tripBadges(null, { checkDone: true }), ['clean'], 'a trip with no result can still be clean');
  assert.deepEqual(tripBadges({ changePct: null, claimHeld: null }, null), []);
});

test('a photo is made smaller, keeping its shape', () => {
  assert.deepEqual(fitSize(4000, 3000), { width: MAX_SIDE, height: 540 });
  assert.deepEqual(fitSize(1080, 1920), { width: 405, height: MAX_SIDE });
  assert.deepEqual(fitSize(600, 400), { width: 600, height: 400 }, 'a small photo is not made bigger');
  assert.equal(fitSize(0, 100), null);
});

test('where to drop the bags rests on the Abu Dhabi Police source', () => {
  const police = SOURCES.find((s) => s.id === 'police-2026');
  assert.ok(police, 'the police source is listed');
  assert.match(police.url, /^https:\/\/gulfnews\.com\//);
  assert.ok(ITEMS.find((i) => i.id === 'rubbish').sources.includes('police-2026'));
  assert.match(en['leave.drop.fine'], /AED 1,000 and 6 black points \(Abu Dhabi Police, 2026\)/);
  assert.match(ar['leave.drop.fine'], /1,000 درهم/);
});

test('the map search only sends two search words, never a place or a trip', () => {
  const code = readFileSync(new URL('../src/features/leave/index.js', import.meta.url), 'utf8');
  assert.match(code, /google\.com\/maps\/search\/\?api=1&query=\$\{encodeURIComponent\(say\('drop\.query'\)\)\}/);
  assert.equal(en['leave.drop.query'], 'waste bin');
});

test('the photo stays on the phone: never sent, and its words say so', () => {
  const files = ['index.js', 'photo.js', 'record.js', 'badges.js']
    .map((n) => readFileSync(new URL(`../src/features/leave/${n}`, import.meta.url), 'utf8'));
  for (const code of files) assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|sendBeacon/);
  assert.match(en['leave.photo.private'], /stays on this phone/);
});

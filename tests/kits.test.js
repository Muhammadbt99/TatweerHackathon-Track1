// Checks on the kit library (src/features/kits/): codes, family codes,
// broken saved data, kit status, the "X of N came back" summary, deposits,
// the sticker link, the table for the evidence folder and the example data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SAVED_KEY, DEPOSIT_AED, FAMILY_MAX, isDay, familyProblem, cleanFamily, emptyLibrary, normalize, kitStatus, summary,
  nextKitCode, addKit, canRemove, removeKit, lendKit, endLend, fixKit, kitLink, kitFromAddress, withoutKit,
  lendsCsv, CSV_COLUMNS, exampleLibrary,
} from '../src/features/kits/kits.js';
import kits from '../src/features/kits/index.js';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems } from '../src/ui/features.js';
import { pickScreen } from '../src/ui/routes.js';
import { createKeyStore } from '../src/ui/storage.js';
import { encodeText } from '../src/ui/qr.js';
import { setLanguage, plural, t, formatNumber } from '../src/strings.js';

// A library with K-01..K-03 and no lends.
function threeKits() {
  let library = emptyLibrary();
  for (let i = 0; i < 3; i += 1) library = addKit(library, '2026-12-10').library;
  return library;
}

// A pretend phone storage, to check what really gets written.
function fakeStorage() {
  const memory = new Map();
  return {
    memory,
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, String(v)),
    removeItem: (k) => memory.delete(k),
    key: (i) => [...memory.keys()][i] ?? null,
    get length() { return memory.size; },
  };
}

// --- the feature itself -----------------------------------------------------------------

test('the kit library is registered, valid, and has a menu row', () => {
  assert.ok(FEATURES.includes(kits));
  assert.deepEqual(featureProblems(kits), []);
  assert.deepEqual(kits.screens.map((s) => s.id), ['kits']);
  assert.deepEqual(kits.menuItems.map((m) => m.screen), ['kits']);
});

test('#kits needs consent like the trip screens (it saves lends), and opens with it', () => {
  const screens = FEATURES.flatMap((feature) => feature.screens ?? []);
  const openIds = screens.filter((s) => s.open).map((s) => s.id);
  assert.ok(!openIds.includes('kits'), 'the kit screen saves data, so it must not be open before consent');
  const extraIds = screens.map((s) => s.id);
  assert.equal(pickScreen('kits', { consent: true, trip: null, extraIds, openIds }), 'kits');
  assert.equal(pickScreen('kits', { consent: false, trip: null, extraIds, openIds }), 'start');
});

// --- dates and family codes -------------------------------------------------------------

test('dates must be real days written YYYY-MM-DD', () => {
  assert.ok(isDay('2026-12-13'));
  assert.ok(isDay('2028-02-29'));
  for (const bad of ['2026-02-30', '2026-13-01', '13/12/2026', '2026-12-1', '', null, undefined, 20261213]) assert.ok(!isDay(bad), String(bad));
});

test('family codes: trip codes and short labels are fine, names can only be warned about', () => {
  for (const good of ['RC-4F7K', 'Family 3', 'family 12', 'عائلة 3', 'Tent B']) assert.equal(familyProblem(good), null, good);
  assert.equal(cleanFamily('  Family   3 '), 'Family 3');
  assert.equal(cleanFamily('عائلة ٣'), 'عائلة 3', 'Arabic digits become 0-9');
  assert.equal(cleanFamily(' rc-4f7k '), 'RC-4F7K', 'a trip code is written in capitals');
  assert.equal(cleanFamily('Family b'), 'Family b', 'other labels stay as typed');
});

test('family codes: empty, too long, phone numbers and odd characters are refused', () => {
  assert.equal(familyProblem(''), 'empty');
  assert.equal(familyProblem('   '), 'empty');
  assert.equal(familyProblem('x'.repeat(FAMILY_MAX)), null);
  assert.equal(familyProblem('x'.repeat(FAMILY_MAX + 1)), 'long');
  assert.equal(familyProblem('0501234567'), 'phone');
  assert.equal(familyProblem('+971 50 123 4567'), 'phone');
  assert.equal(familyProblem('050-123-4567'), 'phone');
  assert.equal(familyProblem('٠٥٠١٢٣٤٥٦٧'), 'phone', 'Arabic digits count too');
  assert.equal(familyProblem('dad@mail.com'), 'chars');
  assert.equal(familyProblem('=HYPERLINK("x")'), 'chars');
  assert.equal(familyProblem('-RC'), 'chars', 'must start with a letter or digit (no spreadsheet formulas)');
  assert.equal(familyProblem('<b>hi</b>'), 'chars');
});

// --- saved data -------------------------------------------------------------------------

test('broken saved data never crashes: it becomes an empty or partial library', () => {
  for (const junk of [null, undefined, 'kits', 42, [], { kits: 'x', lends: 7 }, { kits: [null, 3, 'K-01'] }]) {
    assert.deepEqual(normalize(junk), emptyLibrary(), JSON.stringify(junk));
  }
  const library = normalize({
    kits: [{ code: 'K-02', added: 'yesterday' }, { code: 'K-01', added: '2026-12-01' }, { code: 'K-01' }, { code: 'k-3' }, { code: 'K-1' }],
    lends: [
      { kit: 'K-09', family: 'RC-4F7K', out: '2026-12-02' }, // no such kit
      { kit: 'K-01', family: 'RC-4F7K', out: '2 Dec' }, // bad date
      { kit: 'K-01', out: '2026-12-02' }, // no family code
      { kit: 'K-01', family: '0501234567', out: '2026-12-02' }, // a phone number
      { kit: 'K-01', family: 'Family 1', out: '2026-12-03', back: '2026-12-01', outcome: 'returned', deposit: 'gold', fixed: '2026-12-09' },
      null,
    ],
  });
  assert.deepEqual(library.kits, [{ code: 'K-01', added: '2026-12-01' }, { code: 'K-02', added: null }]);
  assert.equal(library.lends.length, 1);
  assert.deepEqual(library.lends[0], { kit: 'K-01', family: 'Family 1', out: '2026-12-03', back: null, outcome: 'returned', deposit: 'none', fixed: null });
});

test('a kit can only be out once: hand-edited data with two open lends keeps the newest', () => {
  const library = normalize({
    kits: [{ code: 'K-01' }],
    lends: [
      { kit: 'K-01', family: 'Family 2', out: '2026-12-09', deposit: 'given_back' },
      { kit: 'K-01', family: 'Family 1', out: '2026-12-05' },
    ],
  });
  assert.equal(library.lends.length, 1);
  assert.equal(library.lends[0].family, 'Family 2');
  assert.equal(library.lends[0].deposit, 'held', 'a kit that is still out can only have its deposit held');
});

test('normalize keeps good data exactly as it is (saving and loading changes nothing)', () => {
  const example = exampleLibrary();
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(example))), example);
});

// --- kit codes --------------------------------------------------------------------------

test('kit codes go K-01, K-02... and are never given out twice', () => {
  assert.equal(nextKitCode(emptyLibrary()), 'K-01');
  assert.deepEqual(threeKits().kits.map((k) => k.code), ['K-01', 'K-02', 'K-03']);
  assert.equal(nextKitCode(normalize({ kits: [{ code: 'K-01' }, { code: 'K-07' }] })), 'K-08', 'one more than the highest');
  assert.equal(nextKitCode(normalize({ kits: [{ code: 'K-09' }] })), 'K-10');
  assert.equal(nextKitCode(normalize({ kits: [{ code: 'K-99' }] })), 'K-100');
  assert.equal(nextKitCode(normalize({ kits: [{ code: 'K-100' }, { code: 'K-99' }] })), 'K-101');
});

test('only a kit that was never lent can be removed', () => {
  const library = lendKit(threeKits(), { code: 'K-01', family: 'Family 1', date: '2026-12-11', deposit: true });
  assert.ok(!canRemove(library, 'K-01'));
  assert.equal(removeKit(library, 'K-01'), null);
  assert.ok(canRemove(library, 'K-02'));
  assert.deepEqual(removeKit(library, 'K-02').kits.map((k) => k.code), ['K-01', 'K-03']);
  assert.equal(removeKit(library, 'K-42'), null);
});

// --- lending and coming back ----------------------------------------------------------

test('a kit goes: at home, lent, back at home; changes never touch the old library', () => {
  const start = threeKits();
  assert.deepEqual(kitStatus(start, 'K-02'), { kind: 'home' });
  const lent = lendKit(start, { code: 'K-02', family: ' RC-4F7K ', date: '2026-12-11', deposit: true });
  assert.equal(start.lends.length, 0, 'the old library is not changed');
  const status = kitStatus(lent, 'K-02');
  assert.equal(status.kind, 'out');
  assert.equal(status.since, '2026-12-11');
  assert.equal(status.lend.family, 'RC-4F7K');
  assert.equal(status.lend.deposit, 'held');
  const back = endLend(lent, { code: 'K-02', date: '2026-12-13', outcome: 'returned', depositBack: true });
  assert.deepEqual(kitStatus(back, 'K-02'), { kind: 'home' });
  assert.deepEqual(back.lends[0], { kit: 'K-02', family: 'RC-4F7K', out: '2026-12-11', back: '2026-12-13', outcome: 'returned', deposit: 'given_back', fixed: null });
  assert.equal(kitStatus(lent, 'K-02').kind, 'out', 'the old library is not changed');
});

test('what is refused: lending a kit that is out, ending a lend that is not open, bad codes', () => {
  const lent = lendKit(threeKits(), { code: 'K-01', family: 'Family 1', date: '2026-12-11', deposit: false });
  assert.equal(lendKit(lent, { code: 'K-01', family: 'Family 2', date: '2026-12-12', deposit: false }), null, 'already out');
  assert.equal(lendKit(lent, { code: 'K-09', family: 'Family 2', date: '2026-12-12' }), null, 'no such kit');
  assert.equal(lendKit(lent, { code: 'K-02', family: '0501234567', date: '2026-12-12' }), null, 'a phone number');
  assert.equal(lendKit(lent, { code: 'K-02', family: 'Family 2', date: 'today' }), null, 'a bad date');
  assert.equal(endLend(lent, { code: 'K-02', date: '2026-12-12', outcome: 'returned' }), null, 'K-02 is at home');
  assert.equal(endLend(lent, { code: 'K-01', date: '2026-12-12', outcome: 'stolen' }), null, 'unknown outcome');
  assert.equal(fixKit(lent, { code: 'K-01', date: '2026-12-12' }), null, 'only broken or lost kits get fixed');
});

test('broken and lost kits stay out of use until they are fixed or found', () => {
  let library = lendKit(threeKits(), { code: 'K-01', family: 'Family 1', date: '2026-12-05', deposit: true });
  library = endLend(library, { code: 'K-01', date: '2026-12-08', outcome: 'broken', depositBack: false });
  assert.deepEqual(kitStatus(library, 'K-01').kind, 'broken');
  assert.equal(kitStatus(library, 'K-01').since, '2026-12-08');
  assert.equal(lendKit(library, { code: 'K-01', family: 'Family 2', date: '2026-12-09' }), null, 'a broken kit can not be lent');
  library = fixKit(library, { code: 'K-01', date: '2026-12-10' });
  assert.deepEqual(kitStatus(library, 'K-01'), { kind: 'home' });
  assert.equal(summary(library).broken, 1, 'the lend still counts as broken: that is what happened');
  assert.ok(lendKit(library, { code: 'K-01', family: 'Family 2', date: '2026-12-11' }));
});

test('a kit lent again on the day it came back is out (lends stay in order)', () => {
  let library = lendKit(threeKits(), { code: 'K-01', family: 'Family 1', date: '2026-12-05' });
  library = endLend(library, { code: 'K-01', date: '2026-12-08', outcome: 'returned' });
  library = lendKit(library, { code: 'K-01', family: 'Family 2', date: '2026-12-08' });
  assert.equal(kitStatus(normalize(JSON.parse(JSON.stringify(library))), 'K-01').kind, 'out');
});

test('deposits: held while out, then given back or kept; none stays none', () => {
  let library = threeKits();
  library = lendKit(library, { code: 'K-01', family: 'Family 1', date: '2026-12-05', deposit: true });
  library = lendKit(library, { code: 'K-02', family: 'Family 2', date: '2026-12-05', deposit: true });
  library = lendKit(library, { code: 'K-03', family: 'Family 3', date: '2026-12-05', deposit: false });
  assert.equal(summary(library).held, 2);
  assert.equal(summary(library).heldAed, 2 * DEPOSIT_AED);
  library = endLend(library, { code: 'K-01', date: '2026-12-07', outcome: 'returned', depositBack: true });
  library = endLend(library, { code: 'K-02', date: '2026-12-07', outcome: 'lost', depositBack: false });
  library = endLend(library, { code: 'K-03', date: '2026-12-07', outcome: 'returned', depositBack: true });
  assert.deepEqual(library.lends.map((l) => l.deposit), ['given_back', 'kept', 'none']);
  assert.equal(summary(library).held, 0);
  assert.equal(summary(library).kept, 1);
});

// --- the summary ------------------------------------------------------------------------

test('summary with nothing lent: all zeros, never NaN', () => {
  const s = summary(emptyLibrary());
  assert.deepEqual(s, { kits: 0, lends: 0, finished: 0, cameBack: 0, broken: 0, lost: 0, out: 0, held: 0, heldAed: 0, kept: 0 });
  for (const value of Object.values(s)) assert.ok(Number.isFinite(value));
});

test('"X of N came back": N is finished lends; kits still out are counted apart', () => {
  let library = threeKits();
  library = lendKit(library, { code: 'K-01', family: 'Family 1', date: '2026-12-01' });
  library = endLend(library, { code: 'K-01', date: '2026-12-03', outcome: 'returned' });
  library = lendKit(library, { code: 'K-02', family: 'Family 2', date: '2026-12-01' });
  library = endLend(library, { code: 'K-02', date: '2026-12-03', outcome: 'broken' });
  library = lendKit(library, { code: 'K-03', family: 'Family 3', date: '2026-12-01' });
  library = endLend(library, { code: 'K-03', date: '2026-12-04', outcome: 'lost' });
  library = lendKit(library, { code: 'K-01', family: 'Family 4', date: '2026-12-05' });
  const s = summary(library);
  assert.equal(s.lends, 4);
  assert.equal(s.finished, 3);
  assert.equal(s.cameBack, 2, 'whole or broken, the kit came back');
  assert.equal(s.broken, 1);
  assert.equal(s.lost, 1);
  assert.equal(s.out, 1);
});

test('the summary words never show NaN or a percentage, in English or Arabic', () => {
  try {
    for (const lang of ['en', 'ar']) {
      setLanguage(lang);
      for (let n = 0; n <= 120; n += 1) {
        for (const text of [plural('kits.ofLends', n), plural('kits.noneBack', n), t('kits.none'), t('common.aed', { n: formatNumber(n * DEPOSIT_AED, 0) })]) {
          assert.doesNotMatch(text, /NaN|undefined|%|\{/, `${lang} ${n}: ${text}`);
          if (lang === 'ar') assert.doesNotMatch(text, /[A-Za-z]/, `${lang} ${n}: ${text}`);
        }
      }
    }
  } finally {
    setLanguage('en');
  }
  assert.equal(plural('kits.ofLends', 1), 'of 1 finished lend');
  assert.equal(plural('kits.ofLends', 4), 'of 4 finished lends');
});

// --- the sticker link -------------------------------------------------------------------

test('the sticker link is the app\'s own address with ?kit=...#kits (no demo, no lang)', () => {
  assert.equal(kitLink('https://team.github.io/refill/index.html?demo=1&lang=ar#plan', 'K-03'), 'https://team.github.io/refill/index.html?kit=K-03#kits');
  assert.equal(kitLink('https://team.github.io/refill/', 'K-12'), 'https://team.github.io/refill/?kit=K-12#kits');
  assert.equal(kitLink('http://localhost:8080/index.html#kits', 'K-100'), 'http://localhost:8080/index.html?kit=K-100#kits');
});

test('reading the kit back from the address: only real kit codes', () => {
  assert.equal(kitFromAddress('https://team.github.io/refill/index.html?kit=K-03#kits'), 'K-03');
  assert.equal(kitFromAddress('https://team.github.io/refill/index.html?demo=1&kit=k-07#kits'), 'K-07');
  assert.equal(kitFromAddress(kitLink('https://a.b/c/index.html', 'K-100')), 'K-100');
  for (const bad of ['https://a.b/?kit=K-3', 'https://a.b/?kit=<script>', 'https://a.b/?kit=', 'https://a.b/#kits', 'not an address']) {
    assert.equal(kitFromAddress(bad), null, bad);
  }
});

test('after opening the kit, ?kit= is taken away but ?demo, ?lang and the #screen stay', () => {
  assert.equal(withoutKit('https://a.b/app/index.html?demo=1&kit=K-03&lang=ar#kits'), 'https://a.b/app/index.html?demo=1&lang=ar#kits');
  assert.equal(withoutKit('https://a.b/app/index.html?kit=K-03#kits'), 'https://a.b/app/index.html#kits');
});

test('a sticker for a long GitHub Pages address is still a small, easy-to-scan code', () => {
  const link = kitLink('https://technebula-team.github.io/TatweerHackathon-Track1/index.html', 'K-100');
  const { version } = encodeText(link);
  assert.ok(version <= 5, `version ${version} (${link.length} bytes)`);
});

// --- the table for the evidence folder --------------------------------------------------

test('"Copy as a table" gives one CSV row per lend, oldest first, in English', () => {
  const csv = lendsCsv(exampleLibrary()).split('\n');
  assert.equal(csv[0], CSV_COLUMNS.join(','));
  assert.equal(csv[0], 'kit,family_code,out_date,back_date,outcome,deposit');
  assert.deepEqual(csv.slice(1), [
    'K-01,RC-4F7K,2026-12-04,2026-12-06,returned,given_back',
    'K-02,Family 2,2026-12-05,2026-12-08,broken,kept',
    'K-03,RC-9X2M,2026-12-08,2026-12-10,returned,given_back',
    'K-01,Family 3,2026-12-11,,out,held',
  ]);
  assert.equal(lendsCsv(emptyLibrary()), 'kit,family_code,out_date,back_date,outcome,deposit');
});

// --- example data -----------------------------------------------------------------------

test('example data: 3 kits with a history, "3 of 3 came back", 1 out, AED 50 held', () => {
  const library = exampleLibrary();
  assert.deepEqual(library.kits.map((k) => k.code), ['K-01', 'K-02', 'K-03']);
  assert.deepEqual(library.kits.map(({ code }) => kitStatus(library, code).kind), ['out', 'broken', 'home']);
  const s = summary(library);
  assert.equal(s.finished, 3);
  assert.equal(s.cameBack, 3);
  assert.equal(s.out, 1);
  assert.equal(s.heldAed, DEPOSIT_AED);
});

test('example mode never writes the kit list to the phone', () => {
  const storage = fakeStorage();
  const demoKeys = createKeyStore({ demo: true, storage });
  assert.ok(demoKeys.set(SAVED_KEY, exampleLibrary()));
  assert.equal(storage.length, 0);
  const realKeys = createKeyStore({ storage });
  realKeys.set(SAVED_KEY, threeKits());
  assert.ok(storage.getItem('refillcamp.kits'), 'saved under refillcamp.kits');
  assert.ok(realKeys.clearAll());
  assert.equal(storage.length, 0, '"Delete all my data" removes it');
});

test('nothing but codes and dates is saved: no names, no phone numbers', () => {
  const saved = JSON.stringify(exampleLibrary());
  assert.doesNotMatch(saved, /\d{7,}/);
  for (const lend of exampleLibrary().lends) {
    assert.deepEqual(Object.keys(lend).sort(), ['back', 'deposit', 'family', 'fixed', 'kit', 'out', 'outcome']);
    assert.equal(familyProblem(lend.family), null);
  }
});

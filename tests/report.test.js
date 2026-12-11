// Checks on "Report a rubbish spot" (src/features/report/): the message in
// both languages, the note limit, never asking where the phone is, example
// mode never sending, the short list on the phone, and the sources.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import report, { shareMessage, countText } from '../src/features/report/index.js';
import {
  AREAS, AMOUNTS, NOTE_MAX, MAX_DAYS_BACK, SAVED_KEY, KEEP_MAX, CONTACT_CENTRE,
  cleanNote, reportProblems, buildMessage, readReports, withReport, loadReports, saveReport, daysBefore,
} from '../src/features/report/report.js';
import { TOWNS } from '../src/features/weather/forecast.js';
import { LITTER_KINDS } from '../src/litter.js';
import { featureProblems } from '../src/ui/features.js';
import { createKeyStore } from '../src/ui/storage.js';
import { STRINGS, addStrings, setLanguage } from '../src/strings.js';

// Runs `fn` with the feature's words loaded, in one language. Only the
// words added here are taken away again, so the registry checks still see
// each word added once.
async function inLanguage(code, fn) {
  const added = Object.entries(report.strings).map(([lang, table]) => {
    const missing = Object.fromEntries(Object.entries(table).filter(([key]) => !(key in STRINGS[lang])));
    addStrings(lang, missing);
    return [lang, Object.keys(missing)];
  });
  try {
    setLanguage(code);
    return await fn();
  } finally {
    setLanguage('en');
    for (const [lang, keys] of added) for (const key of keys) delete STRINGS[lang][key];
  }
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

// A pretend navigator and window that write down everything asked of them.
// Reading navigator.geolocation is written down too.
function fakePhone({ share = 'ok', open = true } = {}) {
  const calls = [];
  const nav = {
    get geolocation() {
      calls.push('geolocation');
      return { getCurrentPosition: () => calls.push('getCurrentPosition'), watchPosition: () => calls.push('watchPosition') };
    },
  };
  if (share) {
    nav.share = async (data) => {
      calls.push(['share', data.text]);
      if (share === 'closed') throw Object.assign(new Error('closed'), { name: 'AbortError' });
    };
  }
  const win = { open: (url) => { calls.push(['open', url]); return open ? {} : null; } };
  return { nav, win, calls };
}

const fakeCtx = (isDemo = false) => {
  const toasts = [];
  return { isDemo, toasts, toast: (text) => toasts.push(text), keys: createKeyStore({ demo: isDemo, storage: fakeStorage() }) };
};

const { en, ar } = report.strings;
const folder = new URL('../src/features/report/', import.meta.url);
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

const SPOT = { area: 'liwa', kinds: ['bags', 'foodPacks'], amount: 'bag', date: '2026-12-12', note: 'Behind the big dune, past the second car park' };
const TODAY = '2026-12-12';

// --- the feature as a whole ---------------------------------------------------------

test('the feature is valid: one screen (not open before consent), a menu row and a Camp card', () => {
  assert.deepEqual(featureProblems(report), []);
  assert.equal(report.id, 'report');
  assert.deepEqual(report.screens.map((s) => s.id), ['report']);
  assert.notEqual(report.screens[0].open, true, 'it saves a list on the phone, so it waits for consent');
  assert.deepEqual(report.menuItems.map((m) => m.screen), ['report']);
  assert.deepEqual(report.campWidgets.map((w) => w.id), ['report']);
});

test('the areas are the weather check\'s 6 fixed places, and every choice has words in both languages', () => {
  assert.deepEqual(AREAS, TOWNS.map((town) => town.id));
  const keys = [...AREAS.map((a) => `report.area.${a}`), ...AMOUNTS.map((a) => `report.amount.${a}`)];
  for (const key of keys) {
    assert.ok(en[key]?.trim(), `no English for ${key}`);
    assert.ok(ar[key]?.trim(), `no Arabic for ${key}`);
  }
  // The kinds are the app's own rubbish kinds, with the core words.
  for (const kind of LITTER_KINDS) assert.ok(STRINGS.en[`litter.${kind}`] && STRINGS.ar[`litter.${kind}`], kind);
});

test('every t(\'report...\') key in the folder exists in English and Arabic', () => {
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.js') && !n.startsWith('strings.'))) {
    const code = withoutComments(readFileSync(new URL(name, folder), 'utf8'));
    for (const m of code.matchAll(/\bt\('(report\.[a-zA-Z0-9.-]+)'/g)) {
      assert.ok(m[1] in en, `${name} uses missing English: ${m[1]}`);
      assert.ok(m[1] in ar, `${name} uses missing Arabic: ${m[1]}`);
    }
  }
});

test('the Arabic has the same keys and {placeholders}, and no English letters', () => {
  const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  for (const [key, text] of Object.entries(en)) assert.equal(holes(ar[key]), holes(text), key);
  for (const [key, text] of Object.entries(ar)) {
    const latin = text.replace(/\{\w+\}/g, '').replace(/Refill\s+Camp/g, '').match(/[A-Za-z]+/g);
    assert.equal(latin, null, `${key} has English: ${latin?.join(' ')}`);
    assert.doesNotMatch(text, /"/, `${key}: quotes in Arabic are « »`);
  }
});

// --- the message ---------------------------------------------------------------------

test('the message has the area, the kinds, the amount, the date and the landmark', async () => {
  await inLanguage('en', () => {
    const text = buildMessage(SPOT);
    assert.equal(text, [
      'Rubbish left behind in Al Dhafra',
      'Where: Liwa / Tal Moreeb',
      'Near: Behind the big dune, past the second car park',
      'What: Bags, Food packs',
      'How much: About one bag\'s worth',
      'Seen on: 12 Dec 2026',
      '',
      'We saw this while camping and are passing it on. Written with Refill Camp, a school project.',
    ].join('\n'));
    // No landmark: no "Near:" line, and nothing else goes missing.
    const plain = buildMessage({ ...SPOT, note: '   ' });
    assert.doesNotMatch(plain, /Near:/);
    for (const part of ['Liwa / Tal Moreeb', 'Bags, Food packs', 'About one bag\'s worth', '12 Dec 2026']) assert.ok(plain.includes(part), part);
  });
});

test('every area, kind and amount gives a whole message in both languages', async () => {
  for (const lang of ['en', 'ar']) {
    await inLanguage(lang, () => {
      for (const area of AREAS) {
        for (const amount of AMOUNTS) {
          const text = buildMessage({ area, amount, kinds: LITTER_KINDS, date: TODAY, note: 'x' });
          assert.doesNotMatch(text, /undefined|null|NaN|\{\w+\}|report\.|litter\./, `${lang} ${area} ${amount}`);
          assert.ok(text.includes(STRINGS[lang][`report.area.${area}`]));
          assert.ok(text.includes(STRINGS[lang][`report.amount.${amount}`]));
          for (const kind of LITTER_KINDS) assert.ok(text.includes(STRINGS[lang][`litter.${kind}`]), kind);
        }
      }
    });
  }
  await inLanguage('ar', () => {
    const text = buildMessage(SPOT);
    assert.match(text, /ليوا \/ تل مرعب/);
    assert.match(text, /12 ديسمبر 2026/);
    assert.match(text, /أكياس، أغلفة طعام/);
  });
});

test('the landmark: one line, at most NOTE_MAX letters, no phone numbers or emails', async () => {
  assert.equal(NOTE_MAX, 120);
  const long = 'dune '.repeat(100);
  assert.ok([...cleanNote(long)].length <= NOTE_MAX);
  assert.equal(cleanNote('  near the\n\nwell  '), 'near the well');
  assert.equal(cleanNote(undefined), '');
  // Arabic letters count as one each, never cut in half.
  assert.equal([...cleanNote('ك'.repeat(500))].length, NOTE_MAX);
  // Phone numbers and emails are taken out; short numbers in a landmark stay.
  assert.equal(cleanNote('call 050 123 4567 or +971501234567'), 'call … or …');
  assert.equal(cleanNote('اتصلوا ٠٥٠١٢٣٤٥٦٧'), 'اتصلوا …');
  assert.equal(cleanNote('mail me@example.com'), 'mail …');
  assert.equal(cleanNote('call 050  123\n4567 please'), 'call … please', 'a number over two lines is still found');
  assert.equal(cleanNote('km 45, gate 3, 23.1323, 53.7966'), 'km 45, gate 3, 23.1323, 53.7966');
  await inLanguage('en', () => {
    const text = buildMessage({ ...SPOT, note: `${'x'.repeat(NOTE_MAX + 50)} 0501234567` });
    const near = text.split('\n').find((line) => line.startsWith('Near: '));
    assert.equal([...near.slice('Near: '.length)].length, NOTE_MAX);
    assert.doesNotMatch(text, /0501234567/);
  });
});

test('the form checks: area, at least one kind, amount, and a day from the last 30 days', () => {
  assert.deepEqual(reportProblems(SPOT, TODAY), []);
  assert.deepEqual(reportProblems({}, TODAY), ['area', 'kinds', 'amount', 'date']);
  assert.deepEqual(reportProblems({ ...SPOT, area: 'dubai' }, TODAY), ['area']);
  assert.deepEqual(reportProblems({ ...SPOT, kinds: [] }, TODAY), ['kinds']);
  assert.deepEqual(reportProblems({ ...SPOT, kinds: ['gold'] }, TODAY), ['kinds']);
  assert.deepEqual(reportProblems({ ...SPOT, amount: 'tonnes' }, TODAY), ['amount']);
  assert.deepEqual(reportProblems({ ...SPOT, date: '2026-12-13' }, TODAY), ['date'], 'not after today');
  assert.deepEqual(reportProblems({ ...SPOT, date: daysBefore(TODAY, MAX_DAYS_BACK) }, TODAY), []);
  assert.deepEqual(reportProblems({ ...SPOT, date: daysBefore(TODAY, MAX_DAYS_BACK + 1) }, TODAY), ['date']);
  assert.deepEqual(reportProblems({ ...SPOT, date: '' }, TODAY), ['date']);
});

// --- sending ----------------------------------------------------------------------------

test('example mode never sends: no share menu, no WhatsApp, nothing saved', async () => {
  await inLanguage('en', async () => {
    const ctx = fakeCtx(true);
    const phone = fakePhone();
    assert.equal(await shareMessage(ctx, buildMessage(SPOT), phone), false);
    assert.deepEqual(phone.calls, []);
    assert.deepEqual(ctx.toasts, [STRINGS.en['demo.disabled']]);
  });
});

test('sending opens the share menu, or WhatsApp with no number filled in; it never asks where the phone is', async () => {
  await inLanguage('en', async () => {
    const text = buildMessage(SPOT);
    // The share menu.
    let phone = fakePhone();
    assert.equal(await shareMessage(fakeCtx(), text, phone), true);
    assert.deepEqual(phone.calls, [['share', text]]);
    // Closing the share menu sends nothing and counts nothing.
    phone = fakePhone({ share: 'closed' });
    assert.equal(await shareMessage(fakeCtx(), text, phone), false);
    // No share menu: WhatsApp, with no phone number in the link.
    phone = fakePhone({ share: false });
    const ctx = fakeCtx();
    assert.equal(await shareMessage(ctx, text, phone), true);
    const [[what, url]] = phone.calls;
    assert.equal(what, 'open');
    assert.equal(url, `https://wa.me/?text=${encodeURIComponent(text)}`);
    assert.match(url, /^https:\/\/wa\.me\/\?text=/, 'no number: the person picks the chat');
    assert.deepEqual(ctx.toasts, ['WhatsApp opened. Pick a chat and press send.']);
    for (const p of [phone, fakePhone(), fakePhone({ share: 'closed' })]) {
      assert.ok(!p.calls.some((call) => call === 'geolocation'), 'never reads navigator.geolocation');
    }
  });
});

test('no file of the feature asks for the location or goes online by itself', () => {
  for (const name of readdirSync(folder)) {
    const code = withoutComments(readFileSync(new URL(name, folder), 'utf8'));
    assert.doesNotMatch(code, /geolocation|getCurrentPosition|watchPosition/, name);
    assert.doesNotMatch(code, /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/, name);
  }
});

test('no phone number is built in except the official contact centre, shown as a call link', () => {
  assert.equal(CONTACT_CENTRE, '800555');
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.js'))) {
    const code = withoutComments(readFileSync(new URL(name, folder), 'utf8'));
    assert.doesNotMatch(code, /wa\.me\/\d/, `${name}: no WhatsApp number`);
    for (const m of code.matchAll(/\d{6,}/g)) assert.equal(m[0], CONTACT_CENTRE, `${name}: unexpected number ${m[0]}`);
  }
});

// --- the list on this phone -------------------------------------------------------------

test('the list keeps area, kinds, amount and date, never the landmark, newest first', () => {
  const storage = fakeStorage();
  const keys = createKeyStore({ storage });
  assert.deepEqual(loadReports(keys), []);
  assert.ok(saveReport(keys, SPOT));
  assert.ok(saveReport(keys, { ...SPOT, area: 'sila', date: '2026-12-11' }));
  const raw = storage.memory.get(`refillcamp.${SAVED_KEY}`);
  assert.doesNotMatch(raw, /dune|note/);
  assert.deepEqual(loadReports(keys).map((r) => r.area), ['sila', 'liwa']);
  assert.deepEqual(loadReports(keys)[1], { date: '2026-12-12', area: 'liwa', kinds: ['bags', 'foodPacks'], amount: 'bag' });
  // Broken data reads as nothing; the list never grows past KEEP_MAX.
  assert.deepEqual(readReports('junk'), []);
  assert.deepEqual(readReports([{ area: 'x' }, null]), []);
  let list = [];
  for (let i = 0; i < KEEP_MAX + 5; i += 1) list = withReport(list, SPOT);
  assert.equal(list.length, KEEP_MAX);
});

test('example mode keeps the list in memory only', () => {
  const storage = fakeStorage();
  saveReport(createKeyStore({ demo: true, storage }), SPOT);
  assert.equal(storage.memory.size, 0);
});

test('"Messages made on this phone: 3"', async () => {
  await inLanguage('en', () => assert.equal(countText(3), 'Messages made on this phone: 3'));
  await inLanguage('ar', () => assert.equal(countText(3), 'رسائل كُتبت على هذا الهاتف: 3'));
});

// --- sources -------------------------------------------------------------------------------

test('every source row has words, an address or a team-choice reason, and a checked date', () => {
  assert.ok(report.sources.length >= 3);
  for (const row of report.sources) {
    for (const key of ['labelKey', 'valueKey', 'noteKey']) {
      assert.ok(en[row[key]] && ar[row[key]], `${row[key]} needs English and Arabic`);
    }
    assert.match(row.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(row.where?.trim(), `${row.labelKey} says where`);
    if (row.basis === 'source') assert.match(row.url, /^https:\/\/www\.(ead|dmt)\.gov\.ae\//, 'only the authorities\' own pages');
  }
  // The number on the screen comes from an official page.
  const contact = report.sources.find((row) => row.labelKey === 'report.src.contact.label');
  assert.match(contact.where, new RegExp(CONTACT_CENTRE));
  assert.equal(contact.basis, 'source');
});

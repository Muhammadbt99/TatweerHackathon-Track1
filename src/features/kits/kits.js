// The kit library's maths and saving rules. Pure (no page, no phone
// storage), so tests/kits.test.js can check every case.
//
// What is saved, under the key "refillcamp.kits":
//   { kits:  [{ code: 'K-01', added: '2026-12-10' }],
//     lends: [{ kit: 'K-01', family: 'RC-4F7K', out: '2026-12-11',
//               back: null | '2026-12-13',
//               outcome: null (still out) | 'returned' | 'broken' | 'lost',
//               deposit: 'none' | 'held' | 'given_back' | 'kept',
//               fixed: null | '2026-12-15' }] }   (a broken or lost kit back in use)
//
// A kit's status is never saved: it is worked out from its lends, so the two
// can never disagree. Lends are kept oldest first.
//
// Privacy: a lend holds a family CODE (a trip code like RC-4F7K, or a label
// like "Family 3"), never a name. familyProblem() refuses anything that
// looks like a phone number.

import { csvCell } from '../../trip.js';

export const SAVED_KEY = 'kits';
export const DEPOSIT_AED = 50; // the team's choice: enough to matter, small enough for any family
export const FAMILY_MAX = 20; // letters in a family code
export const OUTCOMES = ['returned', 'broken', 'lost'];
const DEPOSITS = ['none', 'held', 'given_back', 'kept'];
const CODE = /^K-(\d{2,})$/;

// A real calendar day written as YYYY-MM-DD.
export function isDay(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text));
  if (!m) return false;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return date.getUTCMonth() === Number(m[2]) - 1 && date.getUTCDate() === Number(m[3]);
}

export const isKitCode = (text) => CODE.test(String(text));
const codeNumber = (code) => Number(CODE.exec(code)[1]);

export const emptyLibrary = () => ({ kits: [], lends: [] });

// --- family codes ------------------------------------------------------------------

// Phones set to Arabic may type ٣ instead of 3: those count as digits too.
const asciiDigits = (text) => String(text)
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
  .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0));

// The family code as it will be saved: digits 0-9, single spaces, no
// spaces at the ends, and a trip code in capitals (rc-4f7k -> RC-4F7K), so
// it matches the code on the family's phone.
export function cleanFamily(text) {
  const family = asciiDigits(text).replace(/\s+/g, ' ').trim();
  return /^rc-[a-z0-9]{4}$/i.test(family) ? family.toUpperCase() : family;
}

// Returns null if the code is fine, or what is wrong: 'empty', 'long',
// 'phone' (7 or more digits) or 'chars' (only letters, digits, spaces and
// dashes; this also keeps out e-mail addresses and spreadsheet formulas).
export function familyProblem(text) {
  const family = cleanFamily(text);
  if (family === '') return 'empty';
  if ((family.match(/\d/g) ?? []).length >= 7) return 'phone';
  if (family.length > FAMILY_MAX) return 'long';
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} -]*$/u.test(family)) return 'chars';
  return null;
}

// --- reading saved data safely ------------------------------------------------------

// Whatever was saved (even broken data) becomes a valid library. Anything
// that makes no sense is left out instead of crashing the screen.
export function normalize(saved) {
  const library = emptyLibrary();
  if (!saved || typeof saved !== 'object') return library;
  const codes = new Set();
  for (const kit of Array.isArray(saved.kits) ? saved.kits : []) {
    if (!kit || !isKitCode(kit.code) || codes.has(kit.code)) continue;
    codes.add(kit.code);
    library.kits.push({ code: kit.code, added: isDay(kit.added) ? kit.added : null });
  }
  library.kits.sort((a, b) => codeNumber(a.code) - codeNumber(b.code));

  const lends = [];
  for (const lend of Array.isArray(saved.lends) ? saved.lends : []) {
    if (!lend || !codes.has(lend.kit) || !isDay(lend.out)) continue;
    if (typeof lend.family !== 'string' || familyProblem(lend.family)) continue;
    const outcome = OUTCOMES.includes(lend.outcome) ? lend.outcome : null;
    let deposit = DEPOSITS.includes(lend.deposit) ? lend.deposit : 'none';
    if (!outcome && deposit !== 'none') deposit = 'held'; // still out: the deposit can only be held
    lends.push({
      kit: lend.kit,
      family: cleanFamily(lend.family),
      out: lend.out,
      back: outcome && isDay(lend.back) && lend.back >= lend.out ? lend.back : null,
      outcome,
      deposit,
      fixed: outcome && outcome !== 'returned' && isDay(lend.fixed) ? lend.fixed : null,
    });
  }
  lends.sort((a, b) => (a.out < b.out ? -1 : a.out > b.out ? 1 : 0)); // stable: same day keeps its order
  // A kit can only be out once at a time. The app never saves two open
  // lends for one kit; if hand-edited data has them, keep the newest.
  const open = new Set();
  for (let i = lends.length - 1; i >= 0; i -= 1) {
    if (lends[i].outcome) continue;
    if (open.has(lends[i].kit)) lends.splice(i, 1);
    else open.add(lends[i].kit);
  }
  library.lends = lends;
  return library;
}

// --- status and the summary ---------------------------------------------------------

const lendsOf = (library, code) => library.lends.filter((lend) => lend.kit === code);

// { kind: 'home' } or { kind: 'out', since, lend } or { kind: 'broken' | 'lost', since, lend }
export function kitStatus(library, code) {
  const lend = lendsOf(library, code).at(-1);
  if (!lend) return { kind: 'home' };
  if (!lend.outcome) return { kind: 'out', since: lend.out, lend };
  if (lend.outcome !== 'returned' && !lend.fixed) return { kind: lend.outcome, since: lend.back, lend };
  return { kind: 'home' };
}

// The numbers at the top of the screen. No percentages on purpose: with a
// handful of lends, "3 of 4" is honest and "75%" sounds like more than it is.
//   finished    lends that have ended (came back, broken or lost)
//   cameBack    of those, the kit came back to the team (whole or broken)
//   out         lends still going: not counted either way until they end
//   held        deposits we still hold for kits that are out
export function summary(library) {
  const finished = library.lends.filter((lend) => lend.outcome);
  const count = (outcome) => finished.filter((lend) => lend.outcome === outcome).length;
  const held = library.lends.filter((lend) => !lend.outcome && lend.deposit === 'held').length;
  return {
    kits: library.kits.length,
    lends: library.lends.length,
    finished: finished.length,
    cameBack: count('returned') + count('broken'),
    broken: count('broken'),
    lost: count('lost'),
    out: library.lends.length - finished.length,
    held,
    heldAed: held * DEPOSIT_AED,
    kept: finished.filter((lend) => lend.deposit === 'kept').length,
  };
}

// --- changes (each returns a new library; the old one is not changed) ---------------

// K-01, K-02... one more than the highest code so far, so a code that is
// on a sticker is never given to another kit. K-100 comes after K-99.
export function nextKitCode(library) {
  const top = library.kits.reduce((max, kit) => Math.max(max, codeNumber(kit.code)), 0);
  return `K-${String(top + 1).padStart(2, '0')}`;
}

export function addKit(library, date) {
  const code = nextKitCode(library);
  return { code, library: { ...library, kits: [...library.kits, { code, added: date }] } };
}

// Only a kit that was never lent can be removed (a mistake when adding it).
export function canRemove(library, code) {
  return library.kits.some((kit) => kit.code === code) && lendsOf(library, code).length === 0;
}

export function removeKit(library, code) {
  if (!canRemove(library, code)) return null;
  return { ...library, kits: library.kits.filter((kit) => kit.code !== code) };
}

// Returns null if the kit can't be lent now (not at home, or a bad family code).
export function lendKit(library, { code, family, date, deposit }) {
  if (!library.kits.some((kit) => kit.code === code) || kitStatus(library, code).kind !== 'home') return null;
  if (familyProblem(family) || !isDay(date)) return null;
  const lend = { kit: code, family: cleanFamily(family), out: date, back: null, outcome: null, deposit: deposit ? 'held' : 'none', fixed: null };
  return { ...library, lends: [...library.lends, lend] };
}

// Ends the kit's open lend. depositBack: was a held deposit given back?
export function endLend(library, { code, date, outcome, depositBack }) {
  const status = kitStatus(library, code);
  if (status.kind !== 'out' || !OUTCOMES.includes(outcome) || !isDay(date)) return null;
  const old = status.lend;
  const deposit = old.deposit === 'held' ? (depositBack ? 'given_back' : 'kept') : 'none';
  const ended = { ...old, back: date < old.out ? old.out : date, outcome, deposit };
  return { ...library, lends: library.lends.map((lend) => (lend === old ? ended : lend)) };
}

// A broken kit that was fixed (or a lost one that was found) is at home
// again. The lend still counts as broken or lost in the summary: that is
// what happened on that lend.
export function fixKit(library, { code, date }) {
  const status = kitStatus(library, code);
  if ((status.kind !== 'broken' && status.kind !== 'lost') || !isDay(date)) return null;
  const old = status.lend;
  return { ...library, lends: library.lends.map((lend) => (lend === old ? { ...old, fixed: date } : lend)) };
}

// --- the QR sticker link ------------------------------------------------------------

// The app's own address with "?kit=K-03#kits". Any other ?demo or ?lang is
// left out, so a sticker always opens the real app in the phone's language.
// The service worker ignores the ?part when it saves files, so the link
// works offline too.
export function kitLink(address, code) {
  const url = new URL(address);
  url.search = '';
  url.hash = 'kits';
  url.searchParams.set('kit', code);
  return url.href;
}

// The kit code in an address, or null if there is none (or it is not a kit code).
export function kitFromAddress(address) {
  try {
    const code = new URL(address).searchParams.get('kit')?.trim().toUpperCase();
    return code && isKitCode(code) ? code : null;
  } catch {
    return null;
  }
}

// The same address without ?kit= (and keeping ?demo and ?lang), so a
// sheet opened from a sticker does not open again on the next redraw.
export function withoutKit(address) {
  const url = new URL(address);
  url.searchParams.delete('kit');
  return url.href;
}

// --- the table for the evidence folder ----------------------------------------------

export const CSV_COLUMNS = ['kit', 'family_code', 'out_date', 'back_date', 'outcome', 'deposit'];

// One row per lend, oldest first. "out" in the outcome column means the
// kit has not come back yet. English words, so every spreadsheet matches.
export function lendsCsv(library) {
  const rows = library.lends.map((lend) => [
    lend.kit, lend.family, lend.out, lend.back, lend.outcome ?? 'out', lend.deposit,
  ].map(csvCell).join(','));
  return [CSV_COLUMNS.join(','), ...rows].join('\n');
}

// --- example data (?demo=1) -----------------------------------------------------------

// Three made-up kits, ending on the app's example "today" (13 Dec 2026).
export function exampleLibrary() {
  return normalize({
    kits: [{ code: 'K-01', added: '2026-12-03' }, { code: 'K-02', added: '2026-12-03' }, { code: 'K-03', added: '2026-12-03' }],
    lends: [
      { kit: 'K-01', family: 'RC-4F7K', out: '2026-12-04', back: '2026-12-06', outcome: 'returned', deposit: 'given_back' },
      { kit: 'K-02', family: 'Family 2', out: '2026-12-05', back: '2026-12-08', outcome: 'broken', deposit: 'kept' },
      { kit: 'K-03', family: 'RC-9X2M', out: '2026-12-08', back: '2026-12-10', outcome: 'returned', deposit: 'given_back' },
      { kit: 'K-01', family: 'Family 3', out: '2026-12-11', back: null, outcome: null, deposit: 'held' },
    ],
  });
}

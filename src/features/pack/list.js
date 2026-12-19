// The packing list's rules: which things to pack for this trip, and which
// ones are ticked. Pure functions: no screen and no storage, so they can be
// tested.
//
// Rule: every number on the list comes from the trip's plan. Nothing is
// invented. A thing with no sourced number (the pump) has no number on the
// list at all. The rubbish bags number is a team choice (bags.js).
//
// The list is never saved. It is worked out from trip.plan and
// trip.planResult each time, so if the plan changes (more jugs), the jug
// line shows the new number and its tick stays. Only the ticks are saved,
// under "refillcamp.pack", by trip code: { 'RC-4F7K': ['jugs', 'pump'] }.
// The trip itself is never changed.

import { CONSTANTS } from '../../constants.js';
import { t, formatNumber } from '../../strings.js';
import { bagsToPack } from './bags.js';

export const SAVED_KEY = 'pack';

// This feature's words: say('count') is t('pack.count').
export const say = (key, vars) => t(`pack.${key}`, vars);

const isCount = (x) => Number.isInteger(x) && x > 0;
const isLitres = (x) => typeof x === 'number' && Number.isFinite(x) && x > 0;

// The things to pack, or null when there is no trip with a plan yet.
// Each thing: { id, key, hintKey?, vars }. The id is what gets ticked, so it
// must never change.
export function packList(trip) {
  const plan = trip?.plan;
  const result = trip?.planResult;
  if (!isCount(result?.jugs) || !isLitres(result?.jugLitres) || !isLitres(result?.totalLitres) || !isCount(plan?.people)) return null;
  return [
    // planWater's big jugs, and the litres each one holds (constants.js jugLitres).
    { id: 'jugs', key: 'pack.item.jugs', hintKey: 'pack.hint.jugs', vars: { n: result.jugs, litres: result.jugLitres, total: result.totalLitres } },
    // In the Refill Camp kit (README, "The Refill Camp kit").
    { id: 'pump', key: 'pack.item.pump', hintKey: 'pack.hint.pump', vars: {} },
    // The number is plan.people. "One cup for each person" is a team choice,
    // not a sourced figure.
    { id: 'cups', key: 'pack.item.cups', hintKey: 'pack.hint.cups', vars: { n: plan.people } },
    // One more cup for each guest in the plan, so nobody needs a small bottle.
    ...(isCount(plan.guests) ? [{ id: 'guest-cups', key: 'pack.item.guestCups', vars: { n: plan.guests } }] : []),
    // In the Refill Camp kit (README, "The Refill Camp kit").
    { id: 'handle', key: 'pack.item.handle', vars: {} },
    // One bag for each day plus one spare: a team choice (bags.js). With no
    // days on the trip there is no number.
    bagsItem(plan.days),
    // README, "Keeping it clean": jugs stay in the shade and out of parked cars.
    { id: 'shade', key: 'pack.item.shade', vars: {} },
  ];
}

function bagsItem(days) {
  const n = bagsToPack(days);
  if (n === null) return { id: 'bags', key: 'pack.item.bags', vars: {} };
  return { id: 'bags', key: 'pack.item.bagsN', hintKey: 'pack.hint.bags', vars: { n } };
}

// The reminder under the list: small bottles are not banned, and the plan is
// a minimum plus the spill reserve (constants.js reserve, WHO TN9: 10%).
export function reminderWords() {
  return say('reminder', { pct: formatNumber(Math.round(CONSTANTS.reserve.value * 100), 0) });
}

// The words for one thing: { label, hint }. Numbers are written for the
// language that is on now.
export function itemWords(item) {
  if (item.own) return { label: item.text, hint: null };
  const vars = {
    n: formatNumber(item.vars.n, 0),
    litres: formatNumber(item.vars.litres),
    total: formatNumber(item.vars.total),
  };
  return { label: t(item.key, vars), hint: item.hintKey ? t(item.hintKey, vars) : null };
}

// --- the ticks --------------------------------------------------------------------------

// Saved data from an older version or a broken write becomes {} (nothing ticked).
export function normalize(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
  const clean = {};
  for (const [code, ids] of Object.entries(saved)) {
    if (Array.isArray(ids)) clean[code] = [...new Set(ids.filter((id) => typeof id === 'string'))];
  }
  return clean;
}

// The ticked ids of one trip. A new trip code has none.
export function ticksFor(saved, code) {
  return normalize(saved)[code] ?? [];
}

// A copy of the saved ticks with one thing ticked (on = true) or unticked.
// The other trips' ticks stay as they are.
export function withTick(saved, code, id, on) {
  const all = normalize(saved);
  const rest = (all[code] ?? []).filter((x) => x !== id);
  return { ...all, [code]: on ? [...rest, id] : rest };
}

// How many things on the list are ticked. Old ids that are no longer on the
// list are not counted.
export function packedCount(list, ticks) {
  return list.filter((item) => ticks.includes(item.id)).length;
}

const countVars = (list, ticks) => ({ packed: formatNumber(packedCount(list, ticks), 0), total: formatNumber(list.length, 0) });

// "4 of 6 packed" (the screen) and "Packing list: 4 of 6 packed" (the Camp tab).
export const countWords = (list, ticks) => say('count', countVars(list, ticks));
export const campWords = (list, ticks) => say('campLink', countVars(list, ticks));

// --- your own things --------------------------------------------------------------------

// Things the family adds themselves ("Prayer mat", "Phone charger"). They are
// kept on this phone under "refillcamp.packOwn" and come back on every trip,
// because a family packs the same things each time. Their ticks are saved
// with the others, by trip code. [{ id: 'own-1', text: 'Prayer mat' }]
export const OWN_KEY = 'packOwn';
export const OWN_MAX = 20;
export const OWN_LENGTH = 60;

// Spaces tidied and cut to OWN_LENGTH. Empty text gives ''.
// Text with nothing to see (only invisible marks) counts as empty.
export const cleanText = (text) => {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, OWN_LENGTH);
  return /[\p{L}\p{N}\p{P}\p{S}]/u.test(clean) ? clean : '';
};

// Saved own things from an older version or a broken write: only good rows stay.
export function normalizeOwn(saved) {
  if (!Array.isArray(saved)) return [];
  const seen = new Set();
  return saved.filter((row) => {
    const ok = row && /^own-\d+$/.test(row.id) && typeof row.text === 'string' && cleanText(row.text) && !seen.has(row.id);
    if (ok) seen.add(row.id);
    return ok;
  }).map((row) => ({ id: row.id, text: cleanText(row.text) })).slice(0, OWN_MAX);
}

// The own things as list items, after the planned ones.
export const ownItems = (saved) => normalizeOwn(saved).map((row) => ({ ...row, own: true }));

// A copy with one more thing, or null when the text is empty, already on the
// list (any case), or the list is full. New ids never reuse an old number.
export function withOwn(saved, text) {
  const rows = normalizeOwn(saved);
  const clean = cleanText(text);
  if (!clean || rows.length >= OWN_MAX || rows.some((row) => row.text.toLowerCase() === clean.toLowerCase())) return null;
  const next = Math.max(0, ...rows.map((row) => Number(row.id.slice(4)))) + 1;
  return [...rows, { id: `own-${next}`, text: clean }];
}

// A copy without one thing.
export const withoutOwn = (saved, id) => normalizeOwn(saved).filter((row) => row.id !== id);

// Counting rubbish: the six kinds, the sums, and the "count rubbish at a
// spot" rows. Pure functions: no page and no saving, so they can be tested.

import { APP_VERSION } from './constants.js';
import { CODE_ALPHABET, csvCell } from './trip.js';
import { t, formatNumber, formatDate } from './strings.js';

export { otherName, kindLabel, OTHER_NAME_LENGTH } from './litter-name.js';

// The six kinds of rubbish, in the order they are shown and saved.
// Only the first one, small WATER bottles, is used for the 50% goal.
export const LITTER_KINDS = ['waterBottles', 'juiceSoda', 'bags', 'foodPacks', 'charcoalWood', 'other'];

// A count is a whole number 0 or more. Anything else is null = "not counted",
// which is NOT the same as 0.
const countOrNull = (x) => (Number.isInteger(x) && x >= 0 ? x : null);

// The six counts of a finished trip. Trips saved by version 1.3.0 have no
// `litter`, so their last four are null.
export function tripLitter(end) {
  return {
    waterBottles: countOrNull(end?.bottlesInRubbish),
    juiceSoda: countOrNull(end?.otherDrinksInRubbish),
    bags: countOrNull(end?.litter?.bags),
    foodPacks: countOrNull(end?.litter?.foodPacks),
    charcoalWood: countOrNull(end?.litter?.charcoalWood),
    other: countOrNull(end?.litter?.other),
  };
}

export function litterTotal(counts) {
  return LITTER_KINDS.reduce((sum, kind) => sum + (countOrNull(counts?.[kind]) ?? 0), 0);
}

// A part as a whole percent of the total; null when there is nothing to share.
export function sharePct(part, total) {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) return null;
  return Math.round((100 * part) / total);
}

// What the rubbish was made of, biggest first:
// [{ kind, count, pct }]. Kinds with none are left out.
export function litterParts(counts) {
  const total = litterTotal(counts);
  const parts = LITTER_KINDS
    .map((kind) => ({ kind, count: countOrNull(counts?.[kind]) ?? 0 }))
    .filter((part) => part.count > 0)
    .sort((a, b) => b.count - a.count);
  const shares = wholeShares(parts);
  return parts.map((part, i) => ({ ...part, pct: total > 0 ? shares[i] : null }));
}

// Whole percents that always add up to exactly 100: round each down, then
// give the missing points to the parts with the biggest remainders
// (75 + 13 + 13 = 101 becomes 75 + 13 + 12). parts: [{ count }].
export function wholeShares(parts) {
  const total = parts.reduce((sum, p) => sum + p.count, 0);
  if (total <= 0) return parts.map(() => null);
  const raw = parts.map((p) => (100 * p.count) / total);
  const shares = raw.map(Math.floor);
  let left = 100 - shares.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (left <= 0) break;
    shares[i] += 1;
    left -= 1;
  }
  return shares;
}

// --- counting rubbish at a public spot -----------------------------------------

// Choices only: the app never asks the phone where it is (no GPS).
export const SPOT_PLACES = ['liwa', 'dhafra', 'sharjah', 'other-emirate'];

// A random name for one count, like LC-4F7K.
export function newCountId(randomFn = Math.random) {
  let id = 'LC-';
  for (let i = 0; i < 4; i += 1) id += CODE_ALPHABET[Math.min(CODE_ALPHABET.length - 1, Math.floor(randomFn() * CODE_ALPHABET.length))];
  return id;
}

// One finished count, ready to save. Kinds nobody tapped are 0 here: the
// team looked at the whole spot, so "none tapped" means "none seen".
export function createSpotCount({ id, date, place, minutes, counts }) {
  return {
    id,
    date,
    place: SPOT_PLACES.includes(place) ? place : null,
    minutes: countOrNull(minutes),
    counts: Object.fromEntries(LITTER_KINDS.map((kind) => [kind, countOrNull(counts?.[kind]) ?? 0])),
    appVersion: APP_VERSION,
  };
}

// The columns of evidence/litter-counts.csv (a test checks they match).
export const SPOT_CSV_COLUMNS = [
  'count_id', 'date', 'place', 'minutes', 'water_bottles', 'juice_soda', 'bags',
  'food_packs', 'charcoal_wood', 'other', 'total', 'water_bottle_share_pct', 'app_version',
];
export const SPOT_CSV_HEADER = SPOT_CSV_COLUMNS.join(',');

export function spotCsvRow(spot) {
  const c = spot?.counts ?? {};
  const total = litterTotal(c);
  const values = {
    count_id: spot?.id,
    date: spot?.date,
    place: SPOT_PLACES.includes(spot?.place) ? spot.place : null,
    minutes: countOrNull(spot?.minutes),
    water_bottles: countOrNull(c.waterBottles),
    juice_soda: countOrNull(c.juiceSoda),
    bags: countOrNull(c.bags),
    food_packs: countOrNull(c.foodPacks),
    charcoal_wood: countOrNull(c.charcoalWood),
    other: countOrNull(c.other),
    total,
    water_bottle_share_pct: sharePct(countOrNull(c.waterBottles) ?? 0, total),
    app_version: spot?.appVersion,
  };
  return SPOT_CSV_COLUMNS.map((column) => csvCell(values[column])).join(',');
}

// The message to send: the same numbers in words.
export function spotShareText(spot) {
  return [
    t('share.spotTitle', { id: spot.id }),
    t('share.spotWhere', { place: t(`place.${spot.place}`), date: formatDate(spot.date), minutes: formatNumber(spot.minutes, 0) }),
    ...LITTER_KINDS.map((kind) => `${t(`litter.${kind}`)}: ${formatNumber(spot.counts[kind], 0)}`),
    `${t('plan.rowTotal')}: ${formatNumber(litterTotal(spot.counts), 0)}`,
    t('share.version', { v: spot.appVersion }),
  ].join('\n');
}

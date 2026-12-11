// The maths and words of "plastic saved": the fewer small bottles (from the
// app's own results, src/trip.js) times the weight of one 500 ml bottle.
// No DOM here, so the tests can check it all.

import { t, formatNumber } from '../../strings.js';

// Weight of one empty 500 ml water bottle, in grams. Source: Masafi's press
// release (UAE, 16 March 2011): "At a weight of just 13 grams". Sidel gave
// a market average of 12 g in 2013, so 13 g does not make the result bigger
// than the sources allow. See `sources` in index.js.
export const BOTTLE_GRAMS = 13;

// Grams of plastic not thrown away, or null when there are not fewer
// bottles or we can't know how many fewer.
export function plasticSavedGrams(r) {
  const fewer = r?.bottlesAvoided;
  if (!Number.isInteger(fewer) || fewer <= 0) return null;
  return fewer * BOTTLE_GRAMS;
}

// Round for people to read: nearest 10 g under 1 kg, otherwise kg with one
// decimal. The unit is picked AFTER rounding, so 996 g is "1 kg", not "1000 g".
// { n, unit: 'g' | 'kg' }, or null.
export function roundWeight(grams) {
  if (typeof grams !== 'number' || !Number.isFinite(grams) || grams <= 0) return null;
  const tens = Math.round(grams / 10) * 10;
  if (tens === 0) return null; // under 5 g: too small to say
  if (tens < 1000) return { n: tens, unit: 'g' };
  return { n: Math.round(grams / 100) / 10, unit: 'kg' };
}

// The line on the Result tab, in the chosen language, or null.
export function plasticLine(r) {
  const weight = roundWeight(plasticSavedGrams(r));
  if (!weight) return null;
  const n = formatNumber(weight.n, 1);
  return weight.unit === 'kg' ? t('plastic.kg', { n }) : t('plastic.grams', { n });
}

// The small print under it: why it is "about".
export function plasticHint() {
  return t('plastic.hint', { g: formatNumber(BOTTLE_GRAMS, 0) });
}

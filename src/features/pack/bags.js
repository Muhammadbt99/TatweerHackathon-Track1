// "Bag in, bag out": how many rubbish bags to pack, the family's promise to
// bring them all home, and how many bags are back in the car. Pure rules,
// no page code, so they are tested.
//
// Rule (a team choice, not a published figure): one bag for each day of the
// trip, plus one spare. The days come from the trip's plan.
//
// Saved on this phone with ctx.keys under "bags", for the current trip only:
// { code, promise: true | false, back: number }. Only numbers and a yes or
// no: no photos, names or places, and nothing is sent. Example mode
// (?demo=1) keeps it in memory (ctx.keys never writes then).

export const SAVED_KEY = 'bags';
export const SPARE_BAGS = 1;

const isCount = (x) => Number.isInteger(x) && x > 0;

// Bags to pack for a trip of this many days, or null when the days are not known.
export function bagsToPack(days) {
  return isCount(days) ? days + SPARE_BAGS : null;
}

// What is saved for this trip. Data for another trip, or broken data, reads
// as no promise and no bags back. "back" is never more than `packed`.
export function readBags(saved, code, packed = null) {
  const ok = Boolean(code && saved && typeof saved === 'object' && saved.code === code);
  const back = ok && Number.isInteger(saved.back) && saved.back > 0 ? saved.back : 0;
  return { promise: ok && saved.promise === true, back: packed === null ? back : Math.min(back, packed) };
}

export function loadBags(keys, code, packed = null) {
  return readBags(keys.get(SAVED_KEY), code, packed);
}

// Saves a change ({ promise } or { back }). The other part stays. Returns true if it was saved.
export function saveBags(keys, code, change, packed = null) {
  if (!code) return false;
  const now = readBags(keys.get(SAVED_KEY), code);
  const next = { ...now, ...change };
  const top = packed ?? Number.MAX_SAFE_INTEGER;
  next.back = Math.max(0, Math.min(Number.isInteger(next.back) ? next.back : 0, top));
  return keys.set(SAVED_KEY, { code, promise: next.promise === true, back: next.back });
}

// True once every packed bag is back in the car.
export const allBagsBack = (back, packed) => isCount(packed) && back >= packed;

// What each trip left behind it: the "leave it clean" photo, whether the
// "Before you drive home" check was all ticked, and whether every rubbish
// bag came home. Kept per trip code, so the trip history can show it for
// old trips too, and turned into badges there and on the Result tab.
// Pure rules, no page code, so they are tested.
//
// Saved with ctx.keys under "camps" as { trips: { CODE: record } }, where
// a record is { checkDone, bagsHome, photo, photoAt }. photo is a small
// JPEG (a data: address, made on the phone by photo.js, with no location
// in it). Only the newest MAX_PHOTOS photos are kept, so the phone never
// fills up. Example mode (?demo=1) keeps it in memory (ctx.keys does).

export const SAVED_KEY = 'camps';
export const MAX_PHOTOS = 10;
export const MAX_TRIPS = 60;

const EMPTY = Object.freeze({ checkDone: false, bagsHome: false, photo: null, photoAt: null });
const isPhoto = (x) => typeof x === 'string' && x.startsWith('data:image/jpeg;base64,');

function tripsOf(saved) {
  return saved && typeof saved === 'object' && saved.trips && typeof saved.trips === 'object' && !Array.isArray(saved.trips)
    ? saved.trips : {};
}

// This trip's record. Unknown trip, or broken data, reads as nothing done.
export function readRecord(saved, code) {
  const r = code ? tripsOf(saved)[code] : null;
  if (!r || typeof r !== 'object') return { ...EMPTY };
  const photo = isPhoto(r.photo) ? r.photo : null;
  return {
    checkDone: r.checkDone === true,
    bagsHome: r.bagsHome === true,
    photo,
    photoAt: photo && typeof r.photoAt === 'string' ? r.photoAt : null,
  };
}

// What to save after a change ({ checkDone }, { bagsHome } or { photo, photoAt }).
// Keeps at most MAX_PHOTOS photos (the newest) and MAX_TRIPS trips.
export function withRecord(saved, code, change) {
  const trips = {};
  for (const [c] of Object.entries(tripsOf(saved))) trips[c] = readRecord(saved, c);
  trips[code] = { ...readRecord(saved, code), ...change };
  if (!isPhoto(trips[code].photo)) { trips[code].photo = null; trips[code].photoAt = null; }

  const withPhoto = Object.keys(trips).filter((c) => trips[c].photo)
    .sort((a, b) => String(trips[b].photoAt ?? '').localeCompare(String(trips[a].photoAt ?? '')));
  for (const c of withPhoto.slice(MAX_PHOTOS)) trips[c] = { ...trips[c], photo: null, photoAt: null };

  const codes = Object.keys(trips);
  for (const c of codes.slice(0, Math.max(0, codes.length - MAX_TRIPS))) if (c !== code) delete trips[c];
  return { trips };
}

export const loadRecord = (keys, code) => readRecord(keys.get(SAVED_KEY), code);

// Returns true if it was saved (false when the phone is full, or no trip).
export function saveRecord(keys, code, change) {
  if (!code) return false;
  return keys.set(SAVED_KEY, withRecord(keys.get(SAVED_KEY), code, change));
}

// The badges a trip earned, in this order:
//   fewer  fewer small water bottles per person per day than the last trip
//   goal   our goal: at least 50% fewer
//   bags   every rubbish bag back in the car
//   clean  every "Before you drive home" item ticked
// results is tripResults() (src/trip.js) or null for a trip not finished.
export const BADGES = ['fewer', 'goal', 'bags', 'clean'];

export function tripBadges(results, record) {
  const r = results ?? {};
  const rec = record ?? EMPTY;
  const earned = {
    fewer: typeof r.changePct === 'number' && r.changePct < 0,
    goal: r.claimHeld === true,
    bags: rec.bagsHome === true,
    clean: rec.checkDone === true,
  };
  return BADGES.filter((id) => earned[id]);
}

// What each trip left behind it: the camp spot photos (on arrival, and
// "leave it clean" before driving home), whether the "Before you drive
// home" check was all ticked, whether every rubbish bag came home, and the
// family's own answer to "Without the jugs, how many small bottles would
// you have opened?". Kept per trip code, so the trip history can show it for
// old trips too, and turned into badges there and on the Result tab.
// Pure rules, no page code, so they are tested.
//
// Saved with ctx.keys under "camps" as { trips: { CODE: record } }, where
// a record is { checkDone, bagsHome, photo, photoAt, arrival, arrivalAt,
// wouldHave }. photo (leaving) and arrival are small JPEGs (data: addresses,
// made on the phone by photo.js, with no location in them). Only the newest
// MAX_PHOTOS trips keep their photos, so the phone never fills up.
// wouldHave is a whole number from 0 to MAX_WOULD_HAVE, or null. Example mode (?demo=1) keeps it in memory (ctx.keys does).

export const SAVED_KEY = 'camps';
export const MAX_PHOTOS = 6;
export const MAX_WOULD_HAVE = 999;
export const MAX_TRIPS = 60;

const EMPTY = Object.freeze({
  checkDone: false, bagsHome: false, photo: null, photoAt: null, arrival: null, arrivalAt: null, wouldHave: null,
});
const isCount = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_WOULD_HAVE;
const isPhoto = (x) => typeof x === 'string' && x.startsWith('data:image/jpeg;base64,');

function tripsOf(saved) {
  return saved && typeof saved === 'object' && saved.trips && typeof saved.trips === 'object' && !Array.isArray(saved.trips)
    ? saved.trips : {};
}

// The example trip (code RC-DEMO, which no real trip can have) starts with
// an example guess, so the Result tab shows that answer in example mode.
export const DEMO_CODE = 'RC-DEMO';
const DEMO_START = Object.freeze({ ...EMPTY, wouldHave: 30 });

// This trip's record. Unknown trip, or broken data, reads as nothing done.
export function readRecord(saved, code) {
  const r = code ? tripsOf(saved)[code] : null;
  if (!r || typeof r !== 'object') return { ...(code === DEMO_CODE ? DEMO_START : EMPTY) };
  const photo = isPhoto(r.photo) ? r.photo : null;
  const arrival = isPhoto(r.arrival) ? r.arrival : null;
  return {
    checkDone: r.checkDone === true,
    bagsHome: r.bagsHome === true,
    photo,
    photoAt: photo && typeof r.photoAt === 'string' ? r.photoAt : null,
    arrival,
    arrivalAt: arrival && typeof r.arrivalAt === 'string' ? r.arrivalAt : null,
    wouldHave: isCount(r.wouldHave) ? r.wouldHave : null,
  };
}

// What to save after a change ({ checkDone }, { bagsHome }, { photo, photoAt },
// { arrival, arrivalAt } or { wouldHave }).
// Keeps at most MAX_PHOTOS photos (the newest) and MAX_TRIPS trips.
export function withRecord(saved, code, change) {
  const trips = {};
  for (const [c] of Object.entries(tripsOf(saved))) trips[c] = readRecord(saved, c);
  trips[code] = { ...readRecord(saved, code), ...change };
  trips[code] = readRecord({ trips }, code); // drops anything that is not a photo or a count

  // Newest first, by the later of the two photo times.
  const newest = (c) => [trips[c].photoAt, trips[c].arrivalAt].map((x) => String(x ?? '')).sort().pop();
  const withPhoto = Object.keys(trips).filter((c) => trips[c].photo || trips[c].arrival)
    .sort((a, b) => newest(b).localeCompare(newest(a)));
  for (const c of withPhoto.slice(MAX_PHOTOS)) trips[c] = { ...trips[c], photo: null, photoAt: null, arrival: null, arrivalAt: null };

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

// "About N fewer small bottles, by your own answer": what the family says
// they would have opened without the jugs, minus what this trip used.
// Kept apart from the app's own estimate (bottlesAvoided in src/trip.js).
// Null when either number is missing. Never below 0.
export function ownAvoided(wouldHave, used) {
  if (!isCount(wouldHave) || !Number.isInteger(used) || used < 0) return null;
  return Math.max(0, wouldHave - used);
}

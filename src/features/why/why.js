// "Why did we open one?": the rules, with no page in them, so they are tested.
//
// Saved with ctx.keys under "why":
//   { trips: { 'RC-4F7K': { list: ['far', 'guests'], pick: 'far' | null } } }
// list has one reason for each small bottle the family said something about,
// oldest first. It is never longer than the number of small bottles tapped.
// pick is the one change they chose for next time (null: the most common one).

export const SAVED_KEY = 'why';
export const REASONS = ['far', 'empty', 'guests', 'cold', 'child'];
export const MAX_TRIPS = 60;

// The example trip has 7 small bottles tapped (src/store.js): 6 with a reason.
const DEMO_CODE = 'RC-DEMO';
const DEMO_RECORD = Object.freeze({ list: ['far', 'far', 'guests', 'cold', 'far', 'guests'], pick: null });

const bottlesOf = (trip) => {
  const n = trip?.counters?.bottlesOpened;
  return Number.isInteger(n) && n > 0 ? n : 0;
};

function tripsOf(saved) {
  const trips = saved?.trips;
  return trips && typeof trips === 'object' && !Array.isArray(trips) ? trips : {};
}

// One trip's record, made safe. Never more reasons than small bottles.
export function readRecord(saved, trip) {
  const raw = tripsOf(saved)[trip?.code] ?? (trip?.code === DEMO_CODE && trip.end ? DEMO_RECORD : null);
  const list = Array.isArray(raw?.list) ? raw.list.filter((r) => REASONS.includes(r)).slice(0, bottlesOf(trip)) : [];
  return { list, pick: list.includes(raw?.pick) ? raw.pick : null };
}

// What to save after a change. The oldest trips go first when there are too many.
function withRecord(saved, trip, record) {
  const trips = { ...tripsOf(saved) };
  delete trips[trip.code]; // so the trip being changed is the newest
  trips[trip.code] = record;
  for (const code of Object.keys(trips).slice(0, -MAX_TRIPS)) delete trips[code];
  return { trips };
}

// One more reason, or null when every small bottle already has one.
export function withReason(saved, trip, reason) {
  const record = readRecord(saved, trip);
  if (!trip?.code || !REASONS.includes(reason) || record.list.length >= bottlesOf(trip)) return null;
  return withRecord(saved, trip, { ...record, list: [...record.list, reason] });
}

// After an undo: drop the newest reasons that no longer have a bottle.
// Without this, a later tap would bring an old reason back.
export const trimmed = (saved, trip) => withRecord(saved, trip, readRecord(saved, trip));

export function withPick(saved, trip, reason) {
  const record = readRecord(saved, trip);
  return record.list.includes(reason) ? withRecord(saved, trip, { ...record, pick: reason }) : null;
}

// [{ reason, n }], most common first. Equal numbers keep the order of REASONS.
export function tally(list) {
  return REASONS.map((reason) => ({ reason, n: list.filter((r) => r === reason).length }))
    .filter((row) => row.n > 0)
    .sort((a, b) => b.n - a.n);
}

// The one thing to change next time: their pick, else the most common reason.
export const chosen = (record) => record.pick ?? tally(record.list)[0]?.reason ?? null;

// Everything the screens show about one trip, or null with no reasons noted.
export function tripWhy(saved, trip) {
  const record = readRecord(saved, trip);
  if (record.list.length === 0) return null;
  const reason = chosen(record);
  return { bottles: bottlesOf(trip), noted: record.list.length, rows: tally(record.list), reason, n: record.list.filter((r) => r === reason).length };
}

// The trip before the one being planned: the finished trip still on the
// Result tab, or the newest old trip while a trip is going on.
export function lastTripForPlan(state) {
  const past = Array.isArray(state?.pastTrips) ? state.pastTrips : [];
  return state?.trip?.end ? state.trip : past[past.length - 1] ?? null;
}

// On the Result tab: did last time's change work? Counts for the same reason
// on the last trip and on this one. Null unless reasons were noted on both
// trips, or this trip opened no small bottle at all.
export function didItWork(saved, state) {
  const { trip } = state ?? {};
  const past = Array.isArray(state?.pastTrips) ? state.pastTrips : [];
  const last = past[past.length - 1];
  if (!trip?.end || !last || last.code === trip.code) return null;
  const before = tripWhy(saved, last);
  if (!before) return null;
  const now = readRecord(saved, trip).list;
  if (now.length === 0 && bottlesOf(trip) > 0) return null;
  return { reason: before.reason, before: before.n, now: now.filter((r) => r === before.reason).length };
}

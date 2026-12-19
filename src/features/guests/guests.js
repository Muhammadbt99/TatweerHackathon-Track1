// Guest night: the rules, with no page in them, so they are tested.
//
// Saved with ctx.keys under "guests": { trips: { 'RC-4F7K': 6 } }, the number
// of guests who came on each trip. No names. The number planned is in the
// trip's plan (plan.guests), and src/plan.js adds the water for them.

import { LIMITS } from '../../constants.js';

export const SAVED_KEY = 'guests';
export const MAX_TRIPS = 60;
const DEMO_CODE = 'RC-DEMO';
const DEMO_GUESTS = 3; // the example family had 3 guests

const isGuests = (n) => Number.isInteger(n) && n >= LIMITS.guests.min && n <= LIMITS.guests.max;
const tripsOf = (saved) => (saved?.trips && typeof saved.trips === 'object' && !Array.isArray(saved.trips) ? saved.trips : {});

// How many guests came, or null when nobody has said yet.
export function guestsCame(saved, trip) {
  const n = tripsOf(saved)[trip?.code];
  if (isGuests(n)) return n;
  return trip?.code === DEMO_CODE && trip.end ? DEMO_GUESTS : null;
}

// What to save. Null for a number that can't be right.
export function withGuests(saved, trip, n) {
  if (!trip?.code || !isGuests(n)) return null;
  const trips = { ...tripsOf(saved) };
  delete trips[trip.code];
  trips[trip.code] = n;
  for (const code of Object.keys(trips).slice(0, -MAX_TRIPS)) delete trips[code];
  return { trips };
}

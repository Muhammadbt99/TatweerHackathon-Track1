// Camp crew: the rules, with no page in them, so they are tested.
//
// Saved with ctx.keys under "crew": { trips: { 'RC-4F7K': ['jug', 'cups'] } },
// the jobs done on each trip. Never who did them: no names, no scores.

export const SAVED_KEY = 'crew';
export const JOBS = ['jug', 'cups', 'shade', 'bags', 'look'];
export const MAX_TRIPS = 60;

const DEMO_CODE = 'RC-DEMO';
const DEMO_JOBS = Object.freeze(['jug', 'cups', 'shade']); // the example family did 3

function tripsOf(saved) {
  const trips = saved?.trips;
  return trips && typeof trips === 'object' && !Array.isArray(trips) ? trips : {};
}

// The jobs done on one trip, made safe, in the order of JOBS. The example
// starts with 3, until somebody changes it.
export function jobsDone(saved, trip) {
  const raw = tripsOf(saved)[trip?.code] ?? (trip?.code === DEMO_CODE && trip.end ? DEMO_JOBS : null);
  return Array.isArray(raw) ? JOBS.filter((job) => raw.includes(job)) : [];
}

// What to save after a tick or an untick. Null when it can't be right.
// The oldest trips go first when there are too many.
export function withJob(saved, trip, job, done) {
  if (!trip?.code || !JOBS.includes(job)) return null;
  const before = jobsDone(saved, trip);
  const trips = { ...tripsOf(saved) };
  delete trips[trip.code]; // so the trip being changed is the newest
  trips[trip.code] = JOBS.filter((j) => (j === job ? done === true : before.includes(j)));
  for (const code of Object.keys(trips).slice(0, -MAX_TRIPS)) delete trips[code];
  return { trips };
}

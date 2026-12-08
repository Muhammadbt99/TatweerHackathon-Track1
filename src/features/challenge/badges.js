// THE BADGE RULES for the camp challenge.
//
// ============================================================================
// THE KEY RULE (it protects the team's evidence):
//   Badges reward COUNTING, USING THE JUGS, FINISHING and HONESTY.
//   They NEVER reward a low number of plastic bottles.
//   - No "zero bottle day" badge, no "fewer bottles" badge, no ranking by % cut.
//   - A bottle count is only ever asked one question here: "was it entered?"
//     (isCount below). Its size never matters: 0 bottles and 500 bottles
//     earn exactly the same badges.
// Why: if badges paid out for small numbers, families would round their
// counts down, and the test of our 50% claim would be worthless.
// tests/challenge.test.js checks this rule on every badge.
// ============================================================================
//
// Pure functions: no page and no storage, so every rule can be tested.
// badgesFor(trip, entry) takes a trip (from the store) and its day-log entry
// (from day-log.js) and says which badges are earned.

import { cleanEntry } from './day-log.js';

// Our own choice (on the Sources screen as "team choice"): reachable on a
// short trip, not a health figure.
export const REFILL_REGULAR_FILLS = 10;

// The before-trip "How sure are you?" answers. ANY answer earns Honest
// count: a rough guess that says it is rough is honest.
const SURENESS = ['counted', 'good-guess', 'rough-guess'];

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
// A count that was entered: a whole number, 0 or more. 0 is a real count.
export const isCount = (x) => Number.isInteger(x) && x >= 0;
const isPositive = (x) => Number.isInteger(x) && x > 0;

// Everything the rules need, read once and made safe. Old trips can miss
// any part, so every missing part becomes "no" or 0, never NaN.
function tripFacts(trip, rawEntry) {
  const t = isObject(trip) ? trip : {};
  const plan = isObject(t.plan) ? t.plan : {};
  const planResult = isObject(t.planResult) ? t.planResult : {};
  const baseline = isObject(t.baseline) ? t.baseline : null;
  const counters = isObject(t.counters) ? t.counters : {};
  const end = isObject(t.end) ? t.end : null;
  const entry = cleanEntry(rawEntry);

  const finished = end !== null;
  const daysCounted = entry.days.length;
  // The trip's length: the real days from the After screen, else the plan.
  let tripDays = null;
  if (isPositive(end?.actualDays)) tripDays = end.actualDays;
  else if (isPositive(plan.days)) tripDays = plan.days;

  return {
    planned: isPositive(plan.people) && isPositive(plan.days),
    planHasJugs: isPositive(planResult.jugs),
    // The last-trip questions, all answered. The bottle number only has to
    // be ENTERED (any whole number, 0 included).
    answeredLastTrip: baseline !== null
      && isPositive(baseline.people) && isPositive(baseline.days)
      && isCount(baseline.bottles)
      && SURENESS.includes(baseline.sureness),
    started: entry.startedOn !== null || daysCounted > 0 || finished,
    jugFills: isCount(counters.jugFills) ? counters.jugFills : 0,
    daysCounted,
    tripDays,
    // Bin check: the empties in the rubbish were counted (any number).
    binCounted: finished && isCount(end.bottlesInRubbish),
    finished,
  };
}

const upTo = (have, need) => ({ have: Math.min(have, need), need });

// The badges, in the order a trip earns them. Each one has:
//   id      its name in the code (words are in strings.en.js)
//   motif   the picture on its medal (medals.js)
//   earned  (facts) -> true / false
//   progress (facts) -> { have, need } or null, for hints like "6 of 10"
export const BADGES = [
  {
    id: 'planner', motif: 'star',
    earned: (f) => f.planned,
  },
  {
    id: 'honest', motif: 'moon',
    earned: (f) => f.answeredLastTrip,
  },
  {
    id: 'jug-crew', motif: 'jugs',
    earned: (f) => f.planned && f.planHasJugs && f.started,
  },
  {
    id: 'first-pour', motif: 'pour',
    earned: (f) => f.jugFills >= 1,
  },
  {
    id: 'day-counter', motif: 'sunrise',
    earned: (f) => f.daysCounted >= 1,
  },
  {
    id: 'refill-regular', motif: 'palm',
    earned: (f) => f.jugFills >= REFILL_REGULAR_FILLS,
    progress: (f) => upTo(f.jugFills, REFILL_REGULAR_FILLS),
  },
  {
    id: 'every-day', motif: 'sun-moon',
    earned: (f) => f.tripDays !== null && f.daysCounted >= f.tripDays,
    progress: (f) => (f.tripDays === null ? null : upTo(f.daysCounted, f.tripDays)),
  },
  {
    id: 'bin-check', motif: 'bin',
    earned: (f) => f.binCounted,
  },
  {
    id: 'trip-complete', motif: 'tent',
    earned: (f) => f.finished,
  },
  {
    // Every step of one whole trip.
    id: 'camel-friend', motif: 'camel',
    earned: (f) => campSteps(f).every(Boolean),
    progress: (f) => ({ have: campSteps(f).filter(Boolean).length, need: campSteps(f).length }),
  },
];

// The five steps of a whole trip, for Camel friend.
function campSteps(f) {
  return [f.planned, f.answeredLastTrip, f.daysCounted >= 1, f.binCounted, f.finished];
}

export const BADGE_IDS = BADGES.map((b) => b.id);

// One trip's badges: [{ id, motif, earned, progress }] in BADGES order.
export function badgesFor(trip, entry) {
  const facts = tripFacts(trip, entry);
  return BADGES.map((badge) => ({
    id: badge.id,
    motif: badge.motif,
    earned: badge.earned(facts) === true,
    progress: badge.progress ? badge.progress(facts) : null,
  }));
}

export function earnedCount(list) {
  return list.filter((b) => b.earned).length;
}

// The first badge not earned yet (the "next badge" hint), or null.
export function nextBadge(list) {
  return list.find((b) => !b.earned) ?? null;
}

// Earned badges the family has not been shown yet.
export function newlyEarned(list, seen = []) {
  return list.filter((b) => b.earned && !seen.includes(b.id)).map((b) => b.id);
}

// All trips together, for the "My badges" screen.
// trips = [{ trip, entry }]  ->  [{ id, motif, trips }] where `trips` is how
// many trips earned that badge.
export function badgeCollection(trips) {
  const counts = new Map(BADGE_IDS.map((id) => [id, 0]));
  for (const { trip, entry } of trips) {
    for (const b of badgesFor(trip, entry)) if (b.earned) counts.set(b.id, counts.get(b.id) + 1);
  }
  return BADGES.map((b) => ({ id: b.id, motif: b.motif, trips: counts.get(b.id) }));
}

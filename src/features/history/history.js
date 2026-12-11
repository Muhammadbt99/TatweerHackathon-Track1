// The rules of the trip history: which trips, in which order, and what to
// show for each. Pure functions: no page and no storage, so they can be tested.
//
// Every number comes from tripResults() in src/trip.js, the same maths as
// the Result tab. Nothing here works out a result of its own: a number
// tripResults() gives as null stays null, and the screen says "not recorded".
//
// Order: pastTrips only ever grows (a finished trip is added when the next
// one starts, see src/screens/plan.js), so its order IS the order the trips
// happened. We keep it, rather than trusting dates from the phone's clock.

import { tripResults, localDate } from '../../trip.js';
import { t, plural, formatNumber, formatDate } from '../../strings.js';

// The day a trip is shown under: the day it finished, or else the day it
// started (the same day the spreadsheet row uses). '' when neither is known.
export function tripDay(trip) {
  return localDate(trip?.end?.finishedAt) || localDate(trip?.createdAt);
}

// One row per trip, oldest first. state is the app's state (never changed).
//   kind: 'finished' (has its end), 'unfinished' (an old trip that was never
//   finished) or 'current' (the trip happening now, not finished yet).
//   results: tripResults(trip) for finished trips, otherwise null.
export function historyRows(state) {
  const past = Array.isArray(state?.pastTrips) ? state.pastTrips : [];
  const trips = past.filter((trip) => trip && typeof trip === 'object').map((trip) => ({ trip, current: false }));
  const now = state?.trip;
  if (now && typeof now === 'object') trips.push({ trip: now, current: true });
  return trips.map(({ trip, current }, index) => {
    const finished = Boolean(trip.end && typeof trip.end === 'object');
    return {
      number: index + 1,
      code: typeof trip.code === 'string' ? trip.code : null,
      day: tripDay(trip),
      kind: finished ? 'finished' : current ? 'current' : 'unfinished',
      results: finished ? tripResults(trip) : null,
    };
  });
}

export const finishedRows = (rows) => rows.filter((row) => row.kind === 'finished');

// What the top of the screen says: no trip at all, only one finished trip
// (no trend yet), or a trend over two or more.
export function historyStage(rows) {
  const finished = finishedRows(rows).length;
  if (finished === 0) return rows.length === 0 ? 'empty' : 'none-finished';
  return finished === 1 ? 'one' : 'many';
}

// The bars of the picture: small water bottles per person per day, oldest
// first. The first bar is the family's habit before Refill Camp (the last
// trip they told us about when their first trip started), if it is known.
// width is a share of the longest bar (0 to 100), only for drawing.
export function chartBars(rows) {
  const finished = finishedRows(rows);
  const bars = [];
  const first = finished[0]?.results;
  if (first && first.beforePerPersonDay !== null) bars.push({ kind: 'before', value: first.beforePerPersonDay });
  for (const row of finished) bars.push({ kind: 'trip', number: row.number, day: row.day, value: row.results.nowPerPersonDay });
  const known = bars.map((bar) => bar.value).filter((value) => value !== null);
  const longest = known.length > 0 ? Math.max(...known) : 0;
  return bars.map((bar) => ({
    ...bar,
    width: bar.value === null ? null : longest > 0 ? Math.round((bar.value / longest) * 100) : 0,
  }));
}

// --- the words of one row (only formatting: every number is from tripResults) ---

const notRecorded = () => t('history.notRecorded');

export const dayText = (row) => (row.day ? formatDate(row.day) : notRecorded());

export function bottlesText(r) {
  return r.bottlesCounted === null ? notRecorded() : `${formatNumber(r.bottlesCounted, 0)} ${plural('result.bottleUnit', r.bottlesCounted)}`;
}

export function sizeText(r) {
  if (r.nowPeople === null || r.nowDays === null) return notRecorded();
  return [plural('result.people', r.nowPeople), plural('result.days', r.nowDays)].join(t('common.comma'));
}

export const perPersonDayText = (r) => (r.nowPerPersonDay === null ? notRecorded() : formatNumber(r.nowPerPersonDay, 2));

// "36% fewer", "the same", "12% more", or "not recorded".
export function changeText(r) {
  if (r.changePct === null) return notRecorded();
  if (r.changePct === 0) return t('history.same');
  return t(r.changePct < 0 ? 'history.fewer' : 'history.more', { n: formatNumber(Math.abs(r.changePct), 0) });
}

// The 50% goal: reached or not. When it can't be checked, the Result tab's
// own sentence says why (no count, no last trip, or a last trip with none).
export function goalText(r) {
  if (r.claimHeld === true) return t('history.goalHeld');
  if (r.claimHeld === false) return t('history.goalNotYet');
  return r.sentence;
}

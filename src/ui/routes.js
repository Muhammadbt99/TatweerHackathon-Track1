// Which screen a "#link" opens. Pure, so the tests can check every case.

export const SCREEN_IDS = ['start', 'plan', 'camp', 'result', 'count', 'sources'];

// Links from version 1 (in messages and printed sheets) still work.
const OLD_LINKS = { welcome: 'plan', before: 'plan', challenge: 'plan', trip: 'camp', after: 'result', results: 'result' };

// "Count rubbish at a spot" is hidden: on 10 Dec 2026 the team dropped that test (nobody could get to a camp). The published count of 5 camps was done by a volunteer: docs/camp-rubbish.md. Its code and tests are kept.
const HIDDEN = { count: 'plan' };

// Opened with no link (or an unknown one): the most useful tab.
function homeTab(trip) {
  if (!trip) return 'plan';
  return trip.end ? 'result' : 'camp';
}

// extraIds: screens added by features. openIds: feature screens that work
// before consent (nothing personal is saved on them, e.g. a demo-day screen
// or the Team results board). opening: the app has just been opened or
// reloaded, so the first page (what is saved, the two ticks, the last trip)
// shows every time, even after consent.
export function pickScreen(link, { consent, trip, extraIds = [], openIds = [], opening = false }) {
  const wanted = OLD_LINKS[link] ?? HIDDEN[link] ?? link;
  if (wanted === 'sources') return wanted; // judges can read the sources first
  if (openIds.includes(wanted)) return wanted;
  if (!consent || opening) return 'start';
  if (wanted === 'start' || !(SCREEN_IDS.includes(wanted) || extraIds.includes(wanted))) return homeTab(trip);
  return wanted;
}

// Saving and loading. Everything stays in this phone's localStorage under
// one key. Nothing is ever sent from here.
//
// Demo mode (?demo=1) is decided HERE, once: a demo store never reads or
// writes localStorage, so a demo link can't overwrite or delete a real trip.

import { planWater } from './plan.js';
import { createTrip } from './trip.js';
import { t } from './strings.js';

export const STORAGE_KEY = 'refillcamp.v1';

export function emptyState() {
  return { version: 1, consent: null, trip: null, pastTrips: [] };
}

// Some browsers throw an error just for touching localStorage (for
// example when storage is blocked), so we ask carefully.
export function browserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

// Read the saved state. Broken or unknown data gives a fresh empty state
// instead of crashing the app.
export function loadState(storage) {
  if (!storage) return emptyState();
  let saved;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    saved = JSON.parse(raw);
  } catch {
    return emptyState();
  }
  if (!saved || typeof saved !== 'object' || saved.version !== 1) return emptyState();
  return {
    version: 1,
    consent: saved.consent && typeof saved.consent === 'object' ? saved.consent : null,
    trip: saved.trip && typeof saved.trip === 'object' ? saved.trip : null,
    pastTrips: Array.isArray(saved.pastTrips) ? saved.pastTrips : [],
  };
}

// Returns true if it worked. It can fail when the phone is full or in
// private browsing, and the screen then shows a warning.
export function saveState(storage, state) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState(storage) {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

// In example mode, "today" on the trip screen is the last day of the
// example trip, so the "Today: 4" line shows a real example.
export const DEMO_TODAY = '2026-12-13';

// Example data for judges and screenshots. Clearly fake: the code
// RC-DEMO can never be a real code (real codes never use the letter O).
export function makeDemoState() {
  const plan = { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };
  const trip = createTrip({
    code: 'RC-DEMO',
    plan,
    planResult: planWater(plan),
    now: '2026-12-12T08:00:00.000Z',
  });
  // otherDrinks: juice and soda bottles and cans (extra info, not in the claim).
  trip.baseline = { people: 4, days: 2, bottles: 36, sureness: 'good-guess', campRegion: 'liwa', otherDrinks: 14 };
  // 7 small bottles tapped so far: the self-running demo taps one more, so
  // the Camp tab then agrees with the 8 empties counted in the rubbish.
  trip.counters = { bottlesOpened: 7, jugFills: 41 };
  // The same taps, day by day (4 + 3 bottles, 22 + 19 jug fills).
  trip.counterDays = {
    '2026-12-12': { bottlesOpened: 4, jugFills: 22 },
    [DEMO_TODAY]: { bottlesOpened: 3, jugFills: 19 },
  };
  trip.end = {
    actualPeople: 4,
    actualDays: 2,
    bottlesInRubbish: 8,
    otherDrinksInRubbish: 12,
    jugsUsed: 3,
    refilledDuringTrip: false,
    refillPlace: '',
    useAgain: 'yes',
    annoying: '',
    other: t('demo.comment'),
    litter: { bags: 6, foodPacks: 10, charcoalWood: 3, other: 2 },
    finishedAt: '2026-12-13T14:00:00.000Z',
  };
  return {
    version: 1,
    consent: { parentOk: true, understood: true, at: '2026-12-12T07:55:00.000Z' },
    trip,
    pastTrips: [],
  };
}

// The one object the app talks to.
//   store.state      -> the data (the app changes it, then calls save)
//   store.save()     -> write to the phone (does nothing in demo mode)
//   store.clearAll() -> delete everything (does nothing in demo mode)
//   store.sync()     -> take in what another tab saved; true if anything changed
export function createStore({ demo = false, storage = browserStorage() } = {}) {
  if (demo) {
    return {
      isDemo: true,
      state: makeDemoState(),
      save: () => false,
      clearAll: () => false,
      sync: () => false,
    };
  }
  const read = () => {
    try { return storage?.getItem(STORAGE_KEY) ?? null; } catch { return null; }
  };
  let known = read(); // what this tab last loaded or saved
  const store = {
    isDemo: false,
    state: loadState(storage),
    save: () => {
      const ok = saveState(storage, store.state);
      if (ok) known = read();
      return ok;
    },
    sync: () => {
      const now = read();
      if (now === known) return false;
      known = now;
      const fresh = loadState(storage);
      const old = store.state.trip;
      // The same trip stays the same object, because an open sheet may be
      // about to write its answers into it.
      if (old && fresh.trip && old.code === fresh.trip.code) {
        for (const key of Object.keys(old)) if (!(key in fresh.trip)) delete old[key];
        fresh.trip = Object.assign(old, fresh.trip);
      }
      store.state = fresh;
      return true;
    },
    clearAll: () => {
      const ok = clearState(storage);
      if (ok) {
        store.state = emptyState();
        known = null;
      }
      return ok;
    },
  };
  return store;
}

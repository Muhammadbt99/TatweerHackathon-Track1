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
  trip.baseline = { people: 4, days: 2, bottles: 36, sureness: 'good-guess' };
  trip.counters = { bottlesOpened: 9, jugFills: 41 };
  trip.end = {
    actualPeople: 4,
    actualDays: 2,
    bottlesInRubbish: 8,
    jugsUsed: 3,
    refilledDuringTrip: false,
    refillPlace: '',
    useAgain: 'yes',
    annoying: t('demo.annoying'),
    other: t('demo.other'),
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
export function createStore({ demo = false, storage = browserStorage() } = {}) {
  if (demo) {
    return {
      isDemo: true,
      state: makeDemoState(),
      save: () => false,
      clearAll: () => false,
    };
  }
  const store = {
    isDemo: false,
    state: loadState(storage),
    save: () => saveState(storage, store.state),
    clearAll: () => {
      const ok = clearState(storage);
      if (ok) store.state = emptyState();
      return ok;
    },
  };
  return store;
}

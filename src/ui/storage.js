// Small saved things that are NOT the trip: the chosen language, and each
// feature's own data (for example badges). Each one is kept in this phone's
// localStorage under its own key, "refillcamp.<name>", next to the trip data
// ("refillcamp.v1", handled by src/store.js).
//
// Two safety rules, the same as for the trip data:
// - Demo mode (?demo=1) never reads or writes the phone's storage. It keeps
//   things in memory for this visit only.
// - "Delete all my data" removes every "refillcamp." key (clearAll below).

import { browserStorage } from '../store.js';

export const KEY_PREFIX = 'refillcamp.';

export function createKeyStore({ demo = false, storage = browserStorage() } = {}) {
  const memory = new Map(); // used in demo mode, or when storage is blocked
  const useMemory = demo || !storage;

  function get(name, fallback = null) {
    const key = KEY_PREFIX + name;
    try {
      const raw = useMemory ? memory.get(key) : storage.getItem(key);
      return raw === undefined || raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback; // broken data: act as if nothing was saved
    }
  }

  // Returns true if it worked (it can fail when the phone is full).
  function set(name, value) {
    const key = KEY_PREFIX + name;
    try {
      const raw = JSON.stringify(value);
      if (useMemory) memory.set(key, raw);
      else storage.setItem(key, raw);
      return true;
    } catch {
      return false;
    }
  }

  function remove(name) {
    const key = KEY_PREFIX + name;
    try {
      if (useMemory) memory.delete(key);
      else storage.removeItem(key);
    } catch {
      // nothing to do
    }
  }

  // Deletes every Refill Camp key on this phone. Does nothing in demo mode.
  function clearAll() {
    if (demo) return false;
    memory.clear();
    if (!storage) return true;
    try {
      const keys = [];
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (key && key.startsWith(KEY_PREFIX)) keys.push(key);
      }
      for (const key of keys) storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  // One feature's own box: storage.forFeature('challenge').get() / .set(x)
  function forFeature(featureId) {
    return {
      get: (fallback = null) => get(`feature.${featureId}`, fallback),
      set: (value) => set(`feature.${featureId}`, value),
      remove: () => remove(`feature.${featureId}`),
    };
  }

  return { get, set, remove, clearAll, forFeature, isDemo: demo };
}

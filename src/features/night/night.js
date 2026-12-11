// The rules of night counting, with no page in them, so the Node tests can
// check them: the on/off choice (saved), the class on <html> (only on the
// Camp tab), and keeping the screen on with the Screen Wake Lock API.
//
// Everything from the browser is passed in (root, keys, nav, doc), so a test
// can use pretend ones.

export const SAVED_KEY = 'night';
export const ROOT_CLASS = 'night-count';

// keys      the key store (src/ui/storage.js): saves the choice
// root      the element that gets the class (document.documentElement)
// nav       navigator (or a pretend one); may have no wakeLock at all
// doc       document, to know if the page is showing (visibilityState)
// onChange  called when "on" or "screen stays on" changes, to redraw
export function createNightMode({ keys, root, nav = null, doc = null, onChange = () => {} }) {
  let on = keys.get(SAVED_KEY, false) === true;
  let onCamp = false;
  let lock = null; // the wake lock, while we hold one
  let asking = null; // the request on its way, if any

  const showing = () => doc?.visibilityState !== 'hidden';
  const wanted = () => on && onCamp && showing();

  // Asks the phone to keep the screen on. Says nothing if it can't.
  function holdScreen() {
    if (lock || asking) return asking ?? Promise.resolve();
    if (typeof nav?.wakeLock?.request !== 'function') return Promise.resolve();
    asking = (async () => {
      try {
        const sentinel = await nav.wakeLock.request('screen');
        if (!wanted()) {
          // Turned off (or left the Camp tab) while we were asking.
          await sentinel.release?.();
          return;
        }
        lock = sentinel;
        // The phone lets go by itself when the page is hidden.
        sentinel.addEventListener?.('release', () => {
          if (lock !== sentinel) return;
          lock = null;
          onChange();
        });
      } catch {
        // Not allowed now (battery saver, page hidden): fine, no message.
      } finally {
        asking = null;
        onChange();
      }
    })();
    return asking;
  }

  async function letGo() {
    const old = lock;
    lock = null;
    if (!old) return;
    onChange();
    try {
      await old.release();
    } catch {
      // already gone: fine
    }
  }

  // Puts the class and the wake lock in line with the choice and the tab.
  // Returns a promise the tests can wait for.
  function sync() {
    root.classList.toggle(ROOT_CLASS, on && onCamp);
    return wanted() ? holdScreen() : letGo();
  }

  return {
    get on() { return on; },
    get awake() { return lock !== null; },
    // Turns night counting on or off and saves the choice. It still works for
    // this visit if saving fails (a full phone).
    set(value) {
      on = Boolean(value);
      keys.set(SAVED_KEY, on);
      onChange();
      return sync();
    },
    // Tells it whether the Camp tab (with this feature's switch) is showing.
    setCamp(value) {
      if (onCamp === Boolean(value)) return Promise.resolve();
      onCamp = Boolean(value);
      return sync();
    },
    // Call when the page is shown or hidden again (visibilitychange).
    sync,
  };
}

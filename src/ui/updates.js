// New versions arrive by themselves: nobody needs a hard refresh.
//
// The service worker (sw.js) saves a copy of the app for offline use. When
// we publish a new version, sw.js changes, the phone fetches it, and the new
// worker takes over ("controllerchange"). This file then reloads the page so
// every file is the new version, never a mix of old and new:
//   - straight away, if the app was opened in the last FRESH_MS (the family
//     has not started doing anything yet);
//   - otherwise the next time they come back to the app (it was hidden, for
//     example on the home screen), so nothing they are doing is cut off.
// It also asks for an update whenever the app comes back into view, and
// every CHECK_MS while it stays open, because phones keep apps open for days.
// The first install (no worker before) never reloads.

export const FRESH_MS = 10_000;
export const CHECK_MS = 60 * 60 * 1000;

export function watchForUpdates({ sw, doc, win, reload, now = () => Date.now() }) {
  if (!sw) return null;
  const openedAt = now();
  const hadWorker = Boolean(sw.controller);
  let waiting = false; // a new version is ready, reload on the next return
  let reloading = false;

  const reloadOnce = () => {
    if (reloading) return;
    reloading = true;
    reload();
  };

  const check = () => sw.getRegistration?.().then((reg) => reg?.update()).catch(() => {});

  sw.addEventListener('controllerchange', () => {
    if (!hadWorker) return; // first install: the page is already new
    if (now() - openedAt < FRESH_MS || doc.visibilityState === 'hidden') reloadOnce();
    else waiting = true;
  });

  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState === 'hidden') {
      if (waiting) reloadOnce(); // reloads quietly while they are away
      return;
    }
    check();
  });

  const timer = win.setInterval(check, CHECK_MS);
  return { check, stop: () => win.clearInterval(timer), get waiting() { return waiting; } };
}

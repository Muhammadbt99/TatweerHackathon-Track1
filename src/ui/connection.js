// Is there internet right now? The phone's own guess (navigator.onLine) is
// often wrong: on Wi-Fi or a weak tower with no real internet it still says
// "online". So while the app is open we also check for real, by asking our
// own website for one tiny file:
//
//   - every CHECK_EVERY_MS while the page is on screen,
//   - straight away when the phone says it is back online, or the page is
//     shown again.
//
// The check is a HEAD request (no file is downloaded) to manifest.webmanifest
// on the same website the app came from. It sends nothing about the family.
// The service worker only answers GET requests, so this one really goes to
// the internet instead of the phone's saved copy.
//
// Everyone who cares listens for the 'refillcamp:connection' event on
// window; event.detail is { online, changed }.

export const CHECK_EVERY_MS = 20000; // team choice: quick enough to notice, light on battery
export const CHECK_TIMEOUT_MS = 6000; // team choice: slower than this counts as no internet
export const EVENT = 'refillcamp:connection';

let online = globalThis.navigator?.onLine !== false;
let timer = null;
let started = false;

export const isOnline = () => online;

function tell(next) {
  const changed = next !== online;
  online = next;
  if (changed) globalThis.window?.dispatchEvent(new CustomEvent(EVENT, { detail: { online, changed } }));
}

// One real check. Ends with true (internet) or false (none).
export async function checkNow(fetchImpl = globalThis.fetch) {
  if (globalThis.navigator?.onLine === false) {
    tell(false);
    return false;
  }
  const stop = new AbortController();
  const late = setTimeout(() => stop.abort(), CHECK_TIMEOUT_MS);
  try {
    const answer = await fetchImpl(`manifest.webmanifest?check=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: stop.signal });
    // Any answer from the server means the internet works.
    tell(Boolean(answer));
    return Boolean(answer);
  } catch {
    tell(false);
    return false;
  } finally {
    clearTimeout(late);
  }
}

function schedule() {
  clearTimeout(timer);
  if (document.hidden) return; // no checks while the app is not on screen
  timer = setTimeout(async () => {
    await checkNow();
    schedule();
  }, CHECK_EVERY_MS);
}

// Starts the checks once. skip: the demo's phones, which never need it.
export function watchConnection({ skip = false } = {}) {
  if (started || skip) return;
  started = true;
  window.addEventListener('offline', () => tell(false));
  window.addEventListener('online', () => checkNow());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkNow();
    schedule();
  });
  checkNow();
  schedule();
}

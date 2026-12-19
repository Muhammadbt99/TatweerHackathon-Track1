// app.js: starts Refill Camp.
//
// Where things are:
//   src/plan.js, trip.js, litter.js, store.js, constants.js   the maths and the saving
//   src/strings.js + src/lang/                                 the words
//   src/scene/                                                 the desert behind the app
//   src/ui/                                                    the frame and shared pieces
//   src/screens/                                               one file per screen
//   src/features/                                              extra features (see registry.js)
//
// Safety rule: text is always put on the page as text, never as HTML
// (see src/ui/dom.js), so nothing a user types can turn into code.

import { watchConnection } from './src/ui/connection.js';
import { setupSound, listenForTaps } from './src/ui/sound.js';
import { t } from './src/strings.js';
import { createStore } from './src/store.js';
import { createKeyStore } from './src/ui/storage.js';
import { startLanguage, applyLanguage } from './src/ui/language.js';
import { createRouter } from './src/ui/router.js';
import { createShell } from './src/ui/shell.js';
import { loadFeatures, addFeatureStyles } from './src/ui/features.js';
import { byId } from './src/ui/dom.js';
import { createScene } from './src/scene/scene.js';
import { SCREENS } from './src/screens/index.js';
import { FEATURES } from './src/features/registry.js';
import { watchForUpdates } from './src/ui/updates.js';

const params = new URLSearchParams(location.search);

// ?demo=1 shows example data. The stores make sure demo data is never
// saved, sent or deleted (see src/store.js and src/ui/storage.js).
const isDemo = params.get('demo') === '1';
const keys = createKeyStore({ demo: isDemo });

// Version 1's weather and badge features are gone: tidy up what they saved.
for (const old of ['feature.weather', 'feature.challenge']) keys.remove(old);

// Language first, so every word (even the example data) is in the right one.
// ?lang=ar in the address wins, then the saved choice, then English. A link's
// choice is saved too, so the home screen icon opens in the same language.
const language = startLanguage({ link: params.get('lang'), saved: keys.get('lang') });
applyLanguage(language);
if (params.get('lang') === language) keys.set('lang', language);

const store = createStore({ demo: isDemo });

// Shows a red message at the top of the page (for problems like a full phone).
let alertKey = null;
function showAlert(key) {
  alertKey = key;
  const box = byId('app-alert');
  box.textContent = t(key);
  box.hidden = false;
}

// A tap puts the message away.
byId('app-alert').addEventListener('click', (event) => { event.currentTarget.hidden = true; });

// If anything breaks, say so on screen instead of failing silently.
window.addEventListener('error', () => showAlert('app.error'));
window.addEventListener('unhandledrejection', () => showAlert('app.error'));

// One object with everything a screen or feature needs.
const ctx = {
  store,
  keys,
  isDemo,
  scene: createScene(),
  features: loadFeatures(FEATURES),
  get state() { return store.state; },
  hasConsent() {
    const c = store.state.consent;
    return isDemo || Boolean(c?.parentOk && c?.understood);
  },
  // Saves to the phone. In demo mode nothing is written (and that is fine).
  save() {
    if (isDemo) return true;
    const ok = store.save();
    if (!ok) showAlert('common.saveFailed');
    else if (alertKey === 'common.saveFailed') byId('app-alert').hidden = true; // saving works again
    return ok;
  },
  go: (id) => router.go(id),
  continueFromStart: () => router.continueFromStart(),
  back: (fallback) => router.back(fallback),
  refresh: () => router.refresh(),
  toast: (text) => shell.toast(text),
  openSaved: () => shell.openSaved(),
  showAlert,
};
for (const problem of ctx.features.problems) console.warn(`Feature problem: ${problem}`);

// The language switch: remember the choice, turn the page, and draw
// everything again in the new words.
function switchLanguage(code) {
  keys.set('lang', code);
  applyLanguage(code);
  // A ?lang= in the address would win on the next reload, so change it too.
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', code);
    history.replaceState(null, '', url);
  }
  shell.build();
  router.refresh();
}

const shell = createShell({ ctx, root: byId('app'), onLanguage: switchLanguage });
const router = createRouter({ ctx, screens: [...SCREENS, ...ctx.features.screens], mount: () => shell.mount, onShow: (id) => shell.update(id) });

// Wait for the features' CSS, so nothing flashes unstyled, then start.
await addFeatureStyles(ctx.features.styles);
shell.build();
// Shown inside another page (the demo's phone): hide the scrollbar (base.css).
if (window.self !== window.top) document.documentElement.classList.add('is-framed');
setupSound(keys);
watchConnection({ skip: isDemo && window.self !== window.top });
listenForTaps(byId('app'));
router.start();
// The app open in two tabs: take in what the other one saved, so neither
// writes old numbers over new ones.
const takeInOtherTab = () => { if (store.sync()) router.recheck(); };
window.addEventListener('storage', takeInOtherTab);
document.addEventListener('visibilitychange', () => { if (!document.hidden) takeInOtherTab(); });
// The app never scrolls sideways. If a phone tries (for example to show a
// focused box), put it straight back, so the screen can't slide off.
window.addEventListener('scroll', () => { if (window.scrollX !== 0) window.scrollTo(0, window.scrollY); }, { passive: true });
// After a reload, start each page at the top (the browser would put it back
// where it was, which hides the title under a half-scrolled page).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// Offline support: the service worker keeps a copy of the app's own files.
// updateViaCache 'none' makes the phone check for a new sw.js every time.
// New versions load by themselves (src/ui/updates.js): no hard refresh needed.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
    // Not fatal: the app still works online (for example on plain http).
  });
  watchForUpdates({ sw: navigator.serviceWorker, doc: document, win: window, reload: () => window.location.reload() });
}

// Lets automated checks (and curious judges) see that the app started.
document.documentElement.dataset.ready = '1';

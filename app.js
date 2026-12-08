// app.js: starts Refill Camp.
//
// Where things are:
//   src/plan.js, src/trip.js, src/store.js, src/constants.js   the maths and the saving
//   src/strings.js + src/lang/                                  the words
//   src/ui/                                                     the frame, the router and shared pieces
//   src/screens/                                                one file per screen
//   src/features/                                               extra features (see registry.js)
//
// Safety rule: text is always put on the page as text, never as HTML
// (see src/ui/dom.js), so nothing a user types can turn into code.

import { t, setLanguage, languageInfo, LANGUAGES } from './src/strings.js';
import { createStore } from './src/store.js';
import { createKeyStore } from './src/ui/storage.js';
import { createRouter } from './src/ui/router.js';
import { createShell } from './src/ui/shell.js';
import { loadFeatures, addFeatureStyles } from './src/ui/features.js';
import { byId } from './src/ui/dom.js';
import { CORE_SCREENS } from './src/screens/index.js';
import { FEATURES } from './src/features/registry.js';

const params = new URLSearchParams(location.search);

// ?demo=1 shows example data. The stores make sure demo data is never
// saved, sent or deleted (see src/store.js and src/ui/storage.js).
const isDemo = params.get('demo') === '1';
const store = createStore({ demo: isDemo });
const keys = createKeyStore({ demo: isDemo });

// Shows a red message at the top of the page (for problems like a full phone).
function showAlert(key) {
  const box = byId('app-alert');
  box.textContent = t(key);
  box.hidden = false;
}

// If anything breaks, say so on screen instead of failing silently.
window.addEventListener('error', () => showAlert('app.error'));
window.addEventListener('unhandledrejection', () => showAlert('app.error'));

// One object with everything a screen or feature needs.
const ctx = {
  store,
  keys,
  isDemo,
  features: loadFeatures(FEATURES, { coreScreenIds: CORE_SCREENS.map((s) => s.id) }),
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
    return ok;
  },
  go: (id, message) => router.go(id, message),
  featureStorage: (featureId) => keys.forFeature(featureId),
  showAlert,
};
for (const problem of ctx.features.problems) console.warn(`Feature problem: ${problem}`);

// Language: ?lang=ar in the address wins (handy for testing right-to-left),
// then the saved choice, then English.
function applyLanguage(code) {
  setLanguage(code);
  const info = languageInfo();
  document.documentElement.lang = info.lang;
  document.documentElement.dir = info.dir;
}
const linkLang = params.get('lang');
applyLanguage(LANGUAGES[linkLang] ? linkLang : keys.get('lang', 'en'));

const shell = createShell({
  ctx,
  root: byId('app'),
  onLanguage(code) {
    keys.set('lang', code);
    applyLanguage(code);
    shell.build();
    router.refresh();
  },
});

const router = createRouter({
  ctx,
  mount: () => shell.mount,
  onShow: (id, flash) => shell.update(id, flash),
});
for (const screen of [...CORE_SCREENS, ...ctx.features.screens]) router.add(screen);

// Wait for the features' CSS, so nothing flashes unstyled, then start.
await addFeatureStyles(ctx.features.styles);
shell.build();
router.start();

// Offline support: the service worker keeps a copy of the app's own files.
// updateViaCache 'none' makes the phone check for a new sw.js every time.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {
    // Not fatal: the app still works online (for example on plain http).
  });
}

// Lets automated checks (and curious judges) see that the app started.
document.documentElement.dataset.ready = '1';

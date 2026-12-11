// NIGHT COUNTING: a switch on the Camp tab, under the two taps. For counting
// by the fire in the dark, without lighting up the camp or dazzling anyone.
//
// When it is on (and only while the Camp tab is showing):
// - <html> gets the class "night-count", and night.css turns the Camp tab
//   very dark and dim amber, with much bigger taps. Nothing new is built:
//   the same taps, the same saving, the same buzz (src/screens/camp.js).
// - The screen is kept on (Screen Wake Lock API), on phones that can. The
//   words "Screen stays on" show only when that really worked.
//
// Files in this folder:
//   night.js   the rules: the choice, the class, the wake lock (tested)
//   night.css  the dark look
//
// Privacy: only "on" or "off" is saved, on this phone, under
// "refillcamp.night". Example mode (?demo=1) never writes to the phone.

import { t } from '../../strings.js';
import { h } from '../../ui/dom.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { createNightMode } from './night.js';

// One for the whole visit: the Camp tab is drawn again after every tap on
// another tab, a language change or a refresh, but the listeners are added
// only once.
let mode = null;
let current = null; // the switch's box on the page now (the newest one)
let watcher = null; // sees when the screen in <main> is swapped

// Is the Camp tab with our switch still on the page?
const check = () => mode.setCamp(Boolean(current?.isConnected));

function redraw() {
  if (!current) return;
  const toggle = current.querySelector('.night-toggle');
  const status = current.querySelector('.night-status');
  const pressed = String(mode.on);
  if (toggle.getAttribute('aria-pressed') !== pressed) toggle.setAttribute('aria-pressed', pressed);
  const words = mode.awake ? t('night.awake') : '';
  if (status.textContent !== words) status.textContent = words;
  status.hidden = !words;
}

function start(ctx) {
  mode = createNightMode({ keys: ctx.keys, root: document.documentElement, nav: navigator, doc: document, onChange: redraw });
  window.addEventListener('hashchange', check);
  document.addEventListener('visibilitychange', () => mode.sync());
  watcher = new MutationObserver(check);
}

function renderSwitch(ctx) {
  if (!mode) start(ctx);
  const box = h('div', { class: 'night' },
    h('button', { type: 'button', id: 'night-toggle', class: 'btn btn-soft night-toggle', 'aria-pressed': String(mode.on), on: { click: () => mode.set(!mode.on) } },
      h('span', { class: 'btn-label' }, t('night.toggle')),
      h('span', { class: 'night-switch', 'aria-hidden': 'true' }, h('span', { class: 'night-knob' }))),
    h('p', { class: 'night-status', 'aria-live': 'polite', hidden: true }));
  current = box;
  redraw();
  // The Camp tab is put on the page straight after this, so the dark look
  // starts now (no bright flash), and is checked again once it is there.
  mode.setCamp(true);
  queueMicrotask(() => {
    watcher.disconnect();
    // <main> is made again when the language changes, so watch the new one.
    const main = box.closest('main');
    if (main) watcher.observe(main, { childList: true });
    check();
  });
  return box;
}

export default {
  id: 'night',
  strings: { en, ar },
  styles: [new URL('./night.css', import.meta.url).href],
  campWidgets: [{ id: 'night-switch', render: renderSwitch }],
};

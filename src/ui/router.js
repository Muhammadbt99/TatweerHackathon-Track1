// Moving between screens with the part of the address after "#":
// #plan, #camp, #result, #count and #sources.
//
// A screen is an object: { id, time, titleKey, render(ctx), scene(ctx) }
//   time   'morning', 'night' or 'sunrise': which scene is behind it ('same':
//          keep the one it was opened from)
//   scene  (optional) puts the right things in the scene

import { t } from '../strings.js';
import { h } from './dom.js';
import { pickScreen } from './routes.js';

// The order of the trip, so moving on slides in from one side and going
// back from the other (parts.css). Other screens just rise; the very first
// screen after opening the app is "first".
const TRIP_ORDER = ['start', 'plan', 'camp', 'result'];

// Marks a screen that has just arrived, so its words and panel come in
// (parts.css). Only when the screen changes: a refresh of the same screen
// stays still. The words are on the page already; this only adds a class,
// and if anything goes wrong the screen simply shows without it.
export function entranceOf(fromId, toId) {
  if (fromId === toId) return null;
  if (fromId === null || fromId === undefined) return 'first';
  const from = TRIP_ORDER.indexOf(fromId);
  const to = TRIP_ORDER.indexOf(toId);
  if (from < 0 || to < 0) return 'rise';
  return to > from ? 'forward' : 'back';
}
function markEntrance(section, fromId, toId) {
  try {
    const entrance = entranceOf(fromId, toId);
    if (!entrance) return;
    section.classList.add('is-entering');
    section.dataset.enter = entrance;
  } catch { /* only looks: never stop the screen */ }
}

export function createRouter({ ctx, mount, screens, onShow }) {
  let currentId = null;
  let lastId = null; // the screen before this one, for Back buttons
  let lastTime = 'morning'; // the picture behind the screen now

  function show(id, moveFocus) {
    const screen = screens.find((s) => s.id === id);
    const section = h('section', { class: ['screen', `screen-${id}`] });
    try {
      section.append(...[screen.render(ctx)].flat(Infinity).filter(Boolean));
      // time 'same': keep the picture of the screen it was opened from (the
      // packing list opened from the Camp tab stays at night).
      const time = screen.time === 'same' ? lastTime : screen.time;
      ctx.scene.show(time, id);
      lastTime = time;
      screen.scene?.(ctx);
    } catch (err) {
      // A broken screen should say so, not leave a blank page.
      console.error(`Screen "${id}" failed`, err);
      section.append(h('div', { class: 'panel' }, h('h1', {}, t('app.name')), h('p', { class: 'form-error' }, t('app.error'))));
    }
    markEntrance(section, currentId, id);
    const heading = section.querySelector('h1');
    heading?.setAttribute('tabindex', '-1');
    mount().replaceChildren(section);
    if (id !== currentId) lastId = currentId;
    currentId = id;
    document.title = t('common.title', { screen: t(screen.titleKey) });
    onShow(id);
    if (moveFocus) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      heading?.focus({ preventScroll: true }); // so screen readers start here
    }
  }

  // The link the app was opened with, kept while the first page shows.
  let afterStart = '';
  const options = (opening = false) => ({
    consent: ctx.hasConsent(), trip: ctx.state.trip, opening,
    extraIds: screens.map((s) => s.id), openIds: screens.filter((s) => s.open).map((s) => s.id),
  });

  function route({ moveFocus = true, opening = false } = {}) {
    const wanted = location.hash.replace('#', '');
    const id = pickScreen(wanted, options(opening));
    if (id === 'start' && wanted !== 'start') afterStart = wanted;
    // Fix the address bar without adding an extra Back step.
    if (id !== wanted) history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    show(id, moveFocus);
  }

  function go(id) {
    if (location.hash === `#${id}`) route();
    else location.hash = `#${id}`;
  }

  function start() {
    window.addEventListener('hashchange', () => route());
    // The demo's phones open straight on the screen they show.
    route({ moveFocus: false, opening: !ctx.isDemo });
  }

  // From the first page on to where the family was going.
  function continueFromStart() {
    const id = pickScreen(afterStart, options());
    afterStart = '';
    go(id);
  }

  // Back to where the family came from (or the fallback when they came by a link).
  function back(fallback) {
    go(lastId && lastId !== currentId && lastId !== 'start' ? lastId : fallback);
  }

  return { go, back, start, continueFromStart, refresh: () => show(currentId, false),
    // Draws again, and moves on if this screen no longer fits (its trip is gone).
    recheck: () => route({ moveFocus: false }), get current() { return currentId; } };
}

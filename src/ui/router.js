// Moving between screens with the part of the address after "#":
// #welcome, #plan, #before, #trip, #after, #results, #sources, plus any
// screen a feature adds (for example #challenge).
//
// A screen is an object: { id, titleKey, render(ctx), ... } and can say:
//   public: true      open it even before the consent boxes are ticked
//   needsTrip: true   no trip yet? go to #plan instead
//   redirect(ctx)     return another screen's id to send people there
//                     (Results does this when the trip isn't finished)

import { t } from '../strings.js';
import { h } from './dom.js';

export function createRouter({ ctx, mount, onShow }) {
  const screens = new Map();
  let flashText = null;
  let currentId = null;

  function add(screen) {
    screens.set(screen.id, screen);
  }

  // Opened with no #screen (or an unknown one): pick the most useful one.
  function homeScreen() {
    const trip = ctx.state.trip;
    if (!trip) return 'plan';
    if (trip.end) return 'results';
    if (!trip.baseline) return 'before';
    return 'trip';
  }

  // Some screens only make sense after earlier steps, so we send people to
  // the step they still need.
  function pickScreen(wanted) {
    const screen = screens.get(wanted);
    if (screen?.public) return wanted;
    if (!ctx.hasConsent()) return 'welcome';
    if (!screen) return homeScreen();
    if (screen.needsTrip && !ctx.state.trip) return 'plan';
    const elsewhere = screen.redirect?.(ctx);
    return elsewhere && elsewhere !== wanted ? pickScreen(elsewhere) : wanted;
  }

  function show(id, moveFocus) {
    const screen = screens.get(id);
    const section = h('section', { id: `screen-${id}`, class: ['screen', `screen-${id}`] });
    try {
      section.append(...[screen.render(ctx)].flat(Infinity).filter(Boolean));
    } catch (err) {
      // A broken screen should say so, not leave a blank page.
      console.error(`Screen "${id}" failed`, err);
      section.append(h('h1', { tabindex: '-1' }, t(screen.titleKey)), h('p', { class: 'form-error' }, t('app.error')));
    }
    // The heading gets focus on every new screen, for screen readers.
    const heading = section.querySelector('h1');
    if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    mount().replaceChildren(section);
    currentId = id;
    document.title = t('common.title', { screen: t(screen.titleKey) });
    onShow(id, flashText);
    flashText = null;
    if (moveFocus) {
      window.scrollTo(0, 0);
      heading?.focus({ preventScroll: true });
    }
  }

  function route({ moveFocus = true } = {}) {
    const wanted = location.hash.replace('#', '');
    const id = pickScreen(wanted);
    if (id !== wanted) {
      // Fix the address bar without adding an extra Back step.
      history.replaceState(null, '', `${location.pathname}${location.search}#${id}`);
    }
    show(id, moveFocus);
  }

  // Go to a screen, optionally with a short message to show there.
  function go(id, message = null) {
    flashText = message;
    if (location.hash === `#${id}`) route();
    else location.hash = `#${id}`;
  }

  function start() {
    window.addEventListener('hashchange', () => route());
    route({ moveFocus: false });
  }

  return {
    add,
    go,
    start,
    // Draw the current screen again (for example after the language changed).
    refresh: () => show(currentId ?? pickScreen(location.hash.replace('#', '')), false),
    get current() { return currentId; },
    get screens() { return [...screens.values()]; },
  };
}

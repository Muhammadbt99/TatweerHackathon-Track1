// Moving between screens with the part of the address after "#":
// #plan, #camp, #result, #count and #sources.
//
// A screen is an object: { id, time, titleKey, render(ctx), scene(ctx) }
//   time   'morning', 'night' or 'sunrise': which scene is behind it
//   scene  (optional) puts the right things in the scene

import { t } from '../strings.js';
import { h } from './dom.js';
import { pickScreen } from './routes.js';

export function createRouter({ ctx, mount, screens, onShow }) {
  let currentId = null;

  function show(id, moveFocus) {
    const screen = screens.find((s) => s.id === id);
    const section = h('section', { class: ['screen', `screen-${id}`] });
    try {
      section.append(...[screen.render(ctx)].flat(Infinity).filter(Boolean));
      ctx.scene.show(screen.time, id);
      screen.scene?.(ctx);
    } catch (err) {
      // A broken screen should say so, not leave a blank page.
      console.error(`Screen "${id}" failed`, err);
      section.append(h('div', { class: 'panel' }, h('h1', {}, t('app.name')), h('p', { class: 'form-error' }, t('app.error'))));
    }
    const heading = section.querySelector('h1');
    heading?.setAttribute('tabindex', '-1');
    mount().replaceChildren(section);
    currentId = id;
    document.title = t('common.title', { screen: t(screen.titleKey) });
    onShow(id);
    if (moveFocus) {
      window.scrollTo(0, 0);
      heading?.focus({ preventScroll: true }); // so screen readers start here
    }
  }

  function route({ moveFocus = true } = {}) {
    const wanted = location.hash.replace('#', '');
    const id = pickScreen(wanted, {
      consent: ctx.hasConsent(), trip: ctx.state.trip,
      extraIds: screens.map((s) => s.id), openIds: screens.filter((s) => s.open).map((s) => s.id),
    });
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
    route({ moveFocus: false });
  }

  return { go, start, refresh: () => show(currentId, false), get current() { return currentId; } };
}

// The frame around every screen: the example-data banner, the top bar
// (name, trip code and menu), the step trail, and the footer.
// The screens themselves are drawn by the router into `mount`.

import { t, availableLanguages, languageInfo, getLanguage } from '../strings.js';
import { APP_VERSION } from '../constants.js';
import { h, svg } from './dom.js';
import { icon } from './icons.js';

// The six steps of a trip, in order (the step trail at the top).
export const STEPS = ['welcome', 'plan', 'before', 'trip', 'after', 'results'];

// The little logo: a sun over a dune, with a water drop.
function logo() {
  return svg('svg', { class: 'logo', viewBox: '0 0 40 40', 'aria-hidden': 'true', focusable: 'false' },
    svg('circle', { class: 'logo-sky', cx: 20, cy: 20, r: 19 }),
    svg('circle', { class: 'logo-sun', cx: 27, cy: 14, r: 5 }),
    svg('path', { class: 'logo-dune', d: 'M1.6 26C9 20 17 20.5 24 24.5s11 4 14.6 2A19 19 0 0 1 1.6 26z' }),
    svg('path', { class: 'logo-drop', d: 'M15 9.5c-3.2 4.2-5.4 7.2-5.4 10a5.4 5.4 0 0 0 10.8 0c0-2.8-2.2-5.8-5.4-10z' }),
    svg('path', { class: 'logo-shine', d: 'M12.6 19.8a2.6 2.6 0 0 0 1.6 2.6' }));
}

export function createShell({ ctx, root, onLanguage }) {
  let parts = null;

  // Has this step been done? (A tick shows on the trail.)
  function stepDone(step) {
    const trip = ctx.state.trip;
    if (step === 'welcome') return ctx.hasConsent();
    if (step === 'plan') return Boolean(trip);
    if (step === 'before') return Boolean(trip?.baseline);
    if (step === 'trip' || step === 'after') return Boolean(trip?.end);
    return false;
  }

  function menuLinks() {
    const links = [{ id: 'sources', label: t('nav.sources'), iconName: 'book' }];
    for (const screen of ctx.features.screens) {
      if (screen.nav) links.push({ id: screen.id, label: t(screen.navKey ?? screen.titleKey), iconName: screen.iconName ?? 'info' });
    }
    return links;
  }

  // "English" and "العربية", each written in its own language. It shows as
  // soon as a second language has its core words (src/lang/ar.js).
  function languageSwitch() {
    const codes = availableLanguages();
    if (codes.length < 2) return null;
    return h('div', { class: 'menu-languages', role: 'group', 'aria-label': t('nav.language') },
      h('p', { class: 'menu-heading' }, icon('globe'), h('span', {}, t('nav.language'))),
      codes.map((code) => h('button', {
        type: 'button',
        class: 'menu-lang',
        lang: languageInfo(code).lang,
        'aria-pressed': code === getLanguage() ? 'true' : 'false',
        on: {
          click: () => {
            onLanguage(code);
            // The menu was drawn again: put the keyboard back on its button.
            root.querySelector('.menu-button')?.focus();
          },
        },
      }, languageInfo(code).name)));
  }

  function build() {
    const chip = h('span', { class: 'trip-chip', id: 'trip-chip', hidden: true });
    const menu = h('details', { class: 'menu', id: 'menu' },
      h('summary', { class: 'menu-button' }, icon('menu'), h('span', {}, t('nav.menu'))),
      h('div', { class: 'menu-panel' },
        h('nav', { 'aria-label': t('nav.menu') },
          h('ul', { class: 'menu-list' }, menuLinks().map((link) => h('li', {},
            h('a', { href: `#${link.id}`, 'data-nav': link.id }, icon(link.iconName), h('span', {}, link.label)))))),
        languageSwitch()));

    const stepLinks = STEPS.map((step, i) => h('li', {},
      h('a', { href: `#${step}`, 'data-step': step },
        h('span', { class: 'step-dot' }, h('span', { class: 'step-num' }, String(i + 1)), icon('check', { className: 'step-tick' })),
        h('span', { class: 'step-name' }, t(`step.${step}`)))));
    const stepNow = h('p', { class: 'step-now', 'aria-hidden': 'true' });

    const flash = h('p', { id: 'flash', class: 'flash', role: 'status', hidden: true });
    const mount = h('div', { id: 'screen-mount' });

    root.replaceChildren(
      h('p', { id: 'demo-banner', class: 'demo-banner', hidden: !ctx.isDemo }, icon('info'), h('span', {}, t('demo.banner'))),
      h('header', { class: 'topbar' },
        h('div', { class: 'topbar-inner' },
          h('a', { class: 'brand', href: '#welcome' }, logo(), h('span', { class: 'brand-name' }, t('app.name'))),
          chip,
          menu)),
      h('nav', { class: 'steps', 'aria-label': t('nav.stepsLabel') },
        h('ol', {}, stepLinks),
        stepNow),
      h('main', { id: 'main' }, flash, mount),
      h('footer', { class: 'footer' },
        h('div', { class: 'footer-inner' },
          h('p', { class: 'footer-tagline' }, t('app.tagline')),
          h('p', { class: 'footer-links' },
            h('a', { href: '#sources' }, t('nav.sources')),
            h('span', { class: 'footer-version' }, t('about.version', { v: APP_VERSION }))))));

    // Close the menu after a choice, or with the Escape key.
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) menu.open = false;
    });
    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });

    parts = { chip, menu, stepLinks: root.querySelectorAll('[data-step]'), stepNow, flash, mount };
    return parts;
  }

  // Called every time a screen is shown.
  function update(currentId, flashText) {
    const { chip, menu, stepLinks, stepNow, flash } = parts;
    const code = ctx.state.trip?.code;
    chip.hidden = !code;
    chip.textContent = code ?? '';
    if (code) chip.setAttribute('aria-label', `${t('trip.code')}: ${code}`);

    const index = STEPS.indexOf(currentId);
    for (const link of stepLinks) {
      const step = link.dataset.step;
      link.classList.toggle('done', stepDone(step));
      if (step === currentId) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    // On small phones only the current step's name is shown, under the dots.
    stepNow.textContent = index >= 0
      ? t('nav.stepOf', { n: index + 1, total: STEPS.length, name: t(`step.${currentId}`) })
      : '';
    stepNow.hidden = index < 0;

    for (const link of menu.querySelectorAll('[data-nav]')) {
      if (link.dataset.nav === currentId) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    menu.open = false;

    flash.textContent = flashText ?? '';
    flash.hidden = !flashText;
  }

  return { build, update, get mount() { return parts.mount; } };
}

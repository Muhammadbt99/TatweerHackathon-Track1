// The frame around every screen: the scene behind, the name and the menu
// button at the top, the three tabs at the bottom, and short messages.

import { isOnline, EVENT as CONNECTION_EVENT } from './connection.js';
import { soundOn, setSoundOn } from './sound.js';
import { t, availableLanguages, languageInfo, getLanguage } from '../strings.js';
import { APP_VERSION } from '../constants.js';
import { h, svg, byId } from './dom.js';
import { icon } from './icons.js';
import { languageToggle } from './language.js';
import { button, fold } from './components.js';
import { openSheet, askSure } from './sheet.js';

export const TABS = [
  { id: 'plan', iconName: 'jug' },
  { id: 'camp', iconName: 'tent' },
  { id: 'result', iconName: 'sunrise' },
];

// The little logo: a sun over a dune, with a water drop.
function logo() {
  return svg('svg', { class: 'logo', viewBox: '0 0 40 40', 'aria-hidden': 'true', focusable: 'false' },
    svg('circle', { cx: 20, cy: 20, r: 19, fill: '#fde8c6' }),
    svg('circle', { cx: 27, cy: 14, r: 5, fill: '#fffdf5' }),
    svg('path', { fill: '#c4501d', d: 'M1.6 26C9 20 17 20.5 24 24.5s11 4 14.6 2A19 19 0 0 1 1.6 26z' }),
    svg('path', { fill: '#0a81cb', stroke: '#fff', 'stroke-width': 1.4, d: 'M15 9.5c-3.2 4.2-5.4 7.2-5.4 10a5.4 5.4 0 0 0 10.8 0c0-2.8-2.2-5.8-5.4-10z' }));
}

export function createShell({ ctx, root, onLanguage }) {
  let mount;
  let tabLinks;

  // "English" and "العربية", each written in its own language.
  function languageButtons(onPick) {
    return h('div', { class: 'language', role: 'group', 'aria-label': t('nav.language') },
      availableLanguages().map((code) => h('button', {
        type: 'button', lang: languageInfo(code).lang, 'data-lang': code,
        'aria-pressed': code === getLanguage() ? 'true' : 'false',
        on: { click: () => onPick(code) },
      }, code === getLanguage() && icon('check'), languageInfo(code).name)));
  }

  async function openMenu() {
    const row = (id, iconName, label, className) => h('button', { type: 'button', class: ['menu-row', className], id: `menu-${id}`, on: { click: () => pick(id) } },
      icon(iconName), h('span', {}, label));
    let pick;
    const choice = await openSheet({
      title: t('nav.menu'),
      render: (close) => {
        pick = close;
        return [
          languageButtons((code) => close(`lang:${code}`)),
          h('div', { class: 'menu-list' },
            // No row for the hidden "count rubbish at a spot" screen: see src/ui/routes.js.
            ctx.features.menuItems.map((item) => row(`feature-${item.screen}`, item.iconName ?? 'chart', t(item.labelKey))),
            row('sound', soundOn() ? 'sound' : 'mute', t(soundOn() ? 'nav.soundOn' : 'nav.soundOff')),
            row('sources', 'book', t('nav.sources')),
            row('saved', 'lock', t('start.whatSaved')),
            row('delete', 'trash', t('delete.button'), 'is-danger')),
          h('p', { class: 'hint menu-foot' },
            ctx.state.trip && h('span', {}, `${t('trip.code')}: `, h('strong', { id: 'menu-code' }, ctx.state.trip.code)),
            h('span', {}, t('about.version', { v: APP_VERSION }))),
        ];
      },
    });
    if (choice?.startsWith('feature-')) ctx.go(choice.slice('feature-'.length));
    else if (choice === 'sound') { setSoundOn(!soundOn()); toast(t(soundOn() ? 'nav.soundNowOn' : 'nav.soundNowOff')); }
    else if (choice === 'sources') ctx.go(choice);
    else if (choice === 'saved') openSaved();
    else if (choice === 'delete') deleteAll();
    else if (choice?.startsWith('lang:')) onLanguage(choice.slice(5));
  }

  // What is saved, in plain words (also opened from the first screen).
  function openSaved() {
    return openSheet({
      title: t('start.whatSaved'),
      render: (close) => [
        h('p', {}, t('start.saved')),
        h('p', {}, t('start.savedWeather')),
        fold({ id: 'saved-more', label: t('result.details'), children: [h('p', {}, t('start.sameWay')), h('p', {}, t('about.text'))] }),
        button({ label: t('common.ok'), onClick: () => close() }),
      ],
    });
  }

  async function deleteAll() {
    if (ctx.isDemo) {
      ctx.toast(t('demo.disabled'));
      return;
    }
    if (!await askSure({ title: t('delete.button'), text: t('delete.confirm'), yes: t('delete.yes'), danger: true })) return;
    // The trip, then every other Refill Camp key (language, spot counts).
    if (!ctx.store.clearAll() || !ctx.keys.clearAll()) {
      ctx.showAlert('common.saveFailed');
      return;
    }
    // What is only remembered until the app closes goes too (see each listener).
    window.dispatchEvent(new Event('refillcamp:deleted'));
    ctx.go('start');
    ctx.toast(t('delete.done'));
  }

  let toastTimer;
  function toast(text) {
    const box = byId('toast');
    box.textContent = text;
    box.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('is-on'), 4500);
  }

  // The strip at the top: "Offline mode" while there is no internet, then
  // "Back online" in green for a few seconds when it returns.
  const offline = () => !isOnline();
  let backTimer;
  function showConnection(event) {
    const bar = root.querySelector('#offline-bar');
    if (!bar) return;
    clearTimeout(backTimer);
    const words = bar.querySelector('span');
    if (offline()) {
      bar.classList.remove('is-back');
      words.textContent = t('offline.bar');
      bar.hidden = false;
    } else if (event?.detail?.changed) {
      bar.classList.add('is-back');
      words.textContent = t('offline.back');
      bar.hidden = false;
      backTimer = setTimeout(() => { bar.hidden = true; bar.classList.remove('is-back'); }, 3500);
    } else {
      bar.hidden = true;
    }
  }
  window.addEventListener(CONNECTION_EVENT, showConnection);

  function build() {
    mount = h('main', { id: 'main' });
    tabLinks = TABS.map((tab) => h('a', { href: `#${tab.id}`, class: 'tab', 'data-tab': tab.id },
      h('span', { class: 'tab-icon' }, icon(tab.iconName)), h('span', { class: 'tab-name' }, t(`tab.${tab.id}`))));
    root.replaceChildren(
      ctx.scene.root,
      ctx.isDemo ? h('p', { id: 'demo-label', class: 'demo-label' }, t('demo.label')) : '',
      // No signal: everything still works from the phone. Shown and hidden by the browser's online / offline events.
      h('p', { id: 'offline-bar', class: 'offline-bar', role: 'status', hidden: !offline() }, icon('cloudOff'), h('span', {}, t('offline.bar'))),
      h('header', { class: 'top' },
        h('p', { class: 'brand' }, logo(), h('span', {}, t('app.name'))),
        languageToggle({ onPick: onLanguage }), // only on the first screen
        h('button', { type: 'button', class: 'round-button', id: 'menu-button', 'aria-label': t('nav.menu'), 'aria-haspopup': 'dialog', on: { click: openMenu } }, icon('dots'))),
      mount,
      h('nav', { class: 'tabs', 'aria-label': t('nav.tabs') }, tabLinks),
      h('p', { id: 'toast', class: 'toast', role: 'status' }));
  }

  // Called every time a screen is shown.
  function update(currentId) {
    for (const link of tabLinks) {
      if (link.dataset.tab === currentId) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    // The first screen has a language switch instead of the menu and tabs.
    const first = currentId === 'start';
    root.querySelector('.tabs').hidden = first;
    root.querySelector('#menu-button').hidden = first;
    root.querySelector('#start-language').hidden = !first;
  }

  return { build, update, toast, openSaved, get mount() { return mount; } };
}

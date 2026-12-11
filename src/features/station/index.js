// REFILL STATION COUNTER (#station, "Refill station counter" in the menu).
// For a stall or event: staff tap "+ one jug emptied" each time a big jug
// is poured out, and the screen shows big numbers a visitor can read from
// across the stall. A QR code opens the water plan so visitors can try it.
//
// It is open before the consent screen (open: true): it saves only a
// counter and the start day, nothing about people. Example mode
// (?demo=1) keeps the counter in memory (ctx.keys never writes).
//
// Files in this folder:
//   counter.js  the rules and the maths from the constants (tested)

import { h } from '../../ui/dom.js';
import { CONSTANTS } from '../../constants.js';
import { qrSvg } from '../../ui/qr.js';
import { screenLink } from '../../ui/address.js';
import { button } from '../../ui/components.js';
import { askSure } from '../../ui/sheet.js';
import { t, formatNumber, formatDate } from '../../strings.js';
import { localDate } from '../../trip.js';
import { DEMO_TODAY } from '../../store.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { load, save, tap, numbers, emptyCounter } from './counter.js';

const prefersLessMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// Example mode always uses the example "today", like the kit library.
const today = (ctx) => (ctx.isDemo ? DEMO_TODAY : localDate(new Date().toISOString()));

// Full screen, if the browser can do it. If not, nothing happens.
function toggleFullscreen(board) {
  try {
    if (document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => {});
    else board.requestFullscreen?.()?.catch?.(() => {});
  } catch {
    // not supported: skip quietly
  }
}

function render(ctx) {
  let counter = load(ctx.keys, today(ctx));

  const bigNumber = (id, label, extra = null) => {
    const value = h('div', { id, class: 'station-value' });
    const root = h('div', { class: 'station-number' }, value, h('div', { class: 'station-label' }, label), extra);
    return { root, value };
  };
  const jugs = bigNumber('station-jugs', t('station.jugsLabel'));
  const litres = bigNumber('station-litres', t('station.litresLabel'));
  const bottles = bigNumber('station-bottles', t('station.bottlesLabel', { ml: formatNumber(CONSTANTS.smallBottleLitres.value * 1000, 0) }), h('p', { class: 'hint' }, t('station.sameWater')));
  const cups = bigNumber('station-cups', t('station.cupsLabel'));
  cups.root.classList.add('station-cups');

  const since = h('p', { class: 'hint', id: 'station-since' });
  // Screen readers get one calm sentence, not every number flickering.
  const status = h('p', { id: 'station-status', class: 'visually-hidden', role: 'status' });

  function show(bumped = null) {
    const n = numbers(counter);
    jugs.value.textContent = formatNumber(n.jugs, 0);
    litres.value.textContent = formatNumber(n.litres, 1);
    bottles.value.textContent = formatNumber(n.smallBottles, 0);
    cups.value.textContent = formatNumber(n.cups, 0);
    since.textContent = t('station.since', { date: formatDate(counter.since) });
    status.textContent = t('station.status', { jugs: formatNumber(n.jugs, 0), litres: formatNumber(n.litres, 1), cups: formatNumber(n.cups, 0) });
    if (bumped && !prefersLessMotion()) {
      const boxes = bumped === 'jugs' ? [jugs.root, litres.root, bottles.root] : [cups.root];
      for (const box of boxes) {
        box.classList.remove('is-bump');
        void box.offsetWidth; // restart the animation
        box.classList.add('is-bump');
      }
    }
  }

  function change(kind, delta) {
    const next = tap(counter, kind, delta);
    if (next === counter || next[kind] === counter[kind]) return;
    const before = counter;
    counter = next;
    if (!save(ctx.keys, counter)) {
      counter = before; // do not show a number that was not saved
      ctx.showAlert('common.saveFailed');
      return;
    }
    show(kind);
  }

  async function startAgain() {
    const yes = await askSure({ title: t('station.againTitle'), text: t('station.againText'), yes: t('station.againYes'), danger: true });
    if (!yes) return;
    const fresh = emptyCounter(today(ctx));
    if (!save(ctx.keys, fresh)) {
      ctx.showAlert('common.saveFailed');
      return;
    }
    counter = fresh;
    show();
    ctx.toast(t('station.reset'));
  }

  const fullscreenButton = button({
    id: 'station-fullscreen', label: t('station.fullscreen'), kind: 'soft', iconName: 'picture', onClick: () => toggleFullscreen(board),
  });
  const label = fullscreenButton.querySelector('.btn-label');
  document.addEventListener('fullscreenchange', () => {
    if (!fullscreenButton.isConnected) return;
    label.textContent = document.fullscreenElement ? t('station.exitFullscreen') : t('station.fullscreen');
  });
  if (!document.fullscreenEnabled) fullscreenButton.hidden = true;

  // A QR code that opens the water plan, so visitors can try it on their phones.
  // It always holds the public address (see src/ui/address.js).
  const qr = h('div', { class: 'station-qr', 'data-screen': 'plan' },
    qrSvg(screenLink(location.href, 'plan'), { size: 180, label: t('station.qrLabel') }),
    h('p', { class: 'hint' }, t('station.qrHint')));

  const board = h('div', { id: 'station-board', class: 'station-board' },
    h('div', { class: 'station-numbers' }, jugs.root, litres.root, bottles.root),
    h('div', { class: 'station-buttons' },
      button({ id: 'station-add-jug', label: t('station.addJug'), iconName: 'jug', onClick: () => change('jugs', 1) }),
      button({ id: 'station-add-cup', label: t('station.addCup'), kind: 'soft', iconName: 'bottle', onClick: () => change('cups', 1) })),
    cups.root,
    h('div', { class: 'station-small' },
      button({ id: 'station-undo-jug', label: t('station.undoJug'), kind: 'quiet', iconName: 'undo', onClick: () => change('jugs', -1) }),
      button({ id: 'station-undo-cup', label: t('station.undoCup'), kind: 'quiet', iconName: 'undo', onClick: () => change('cups', -1) }),
      fullscreenButton),
    qr,
    since,
    status);
  show();

  return [
    h('div', { class: 'sky' }, h('h1', {}, t('station.title')), h('p', { class: 'lede' }, t('station.lede'))),
    board,
    h('div', { class: 'panel' },
      h('div', { class: 'stack' },
        h('p', { class: 'hint' }, t('station.honest')),
        h('p', { class: 'hint' }, t('station.nothingPersonal')),
        button({ id: 'station-again', label: t('station.again'), kind: 'quiet', iconName: 'trash', onClick: startAgain }))),
  ];
}

export const stationScreen = {
  id: 'station',
  time: 'morning',
  titleKey: 'station.title',
  open: true, // works before consent: it saves only a counter
  render,
};

export default {
  id: 'station',
  strings: { en, ar },
  styles: [new URL('./station.css', import.meta.url).href],
  screens: [stationScreen],
  menuItems: [{ screen: 'station', iconName: 'jug', labelKey: 'station.title' }],
};

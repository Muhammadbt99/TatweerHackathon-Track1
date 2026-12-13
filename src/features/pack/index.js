// PACKING LIST (#pack, "Packing list" in the menu). A short list to tick
// before the trip: the big jugs, the pump, the cups, rubbish bags and shade
// for the jugs. The Camp tab shows "Packing list: 4 of 6 packed", and the
// Plan tab has a small link to it once there is a trip.
//
// Files in this folder:
//   list.js  the rules: the list from the trip's plan, the ticks (tested)
//   bags.js  the rubbish bags: how many, the promise, bags back (tested)
//
// Every number on the list comes from the trip's plan (trip.plan and
// trip.planResult). The list itself is never saved and the trip is never
// changed. Only the ticks are saved, on this phone, under "refillcamp.pack",
// by trip code, so a new trip starts with no ticks. Example mode (?demo=1)
// keeps the ticks in memory only (ctx.keys).

import { h, fill } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button, tickBox } from '../../ui/components.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { loadBags, saveBags, SPARE_BAGS } from './bags.js';
import { SAVED_KEY, say, packList, itemWords, reminderWords, ticksFor, withTick, countWords, campWords } from './list.js';

const loadTicks = (ctx, code) => ticksFor(ctx.keys.get(SAVED_KEY), code);

// The list on paper: hidden on screen (pack.css), alone when printed.
function printSheet(trip, list, ticks) {
  return [
    h('h2', {}, say('printTitle', { code: trip.code })),
    h('ul', { class: 'pack-print-list' }, list.map((item) => {
      const words = itemWords(item);
      return h('li', {},
        h('span', { class: 'pack-print-box' }, ticks.includes(item.id) && icon('check')),
        h('span', {}, words.label, words.hint && [h('br'), h('span', { class: 'pack-print-small' }, words.hint)]));
    })),
    h('p', {}, reminderWords()),
    h('p', { class: 'pack-print-small' }, say('madeWith')),
  ];
}

// "Our promise: every bag goes home" and one button. After the tap it is a
// calm confirmed line. Saved for this trip only (bags.js).
function promiseCard(ctx, trip) {
  const card = h('div', { class: 'pack-promise', id: 'pack-promise' });
  function show() {
    const made = loadBags(ctx.keys, trip.code).promise;
    card.classList.toggle('is-made', made);
    fill(card, made
      ? [icon('check'), h('p', { role: 'status' }, say('promise.done'))]
      : [h('p', {}, h('b', {}, say('promise.title'))),
        button({ id: 'pack-promise-button', label: say('promise.button'), kind: 'soft', onClick: tapPromise })]);
  }
  function tapPromise() {
    if (!saveBags(ctx.keys, trip.code, { promise: true })) ctx.showAlert('common.saveFailed');
    show();
  }
  show();
  return card;
}

const packScreen = {
  id: 'pack',
  time: 'morning',
  titleKey: 'pack.title',

  render(ctx) {
    const trip = ctx.state.trip;
    const list = packList(trip);
    if (!list) {
      return [
        h('div', { class: 'sky' }, h('h1', {}, say('title')), h('p', { class: 'lede' }, say('emptyTitle'))),
        h('div', { class: 'panel' }, h('div', { class: 'stack' },
          h('p', {}, say('empty')),
          button({ id: 'pack-go-plan', label: say('emptyButton'), iconEnd: 'arrow', onClick: () => ctx.go('plan') }))),
      ];
    }

    const count = h('p', { class: 'lede pack-count', 'aria-live': 'polite' });
    const sheet = h('div', { class: 'pack-print', id: 'pack-print-sheet' });
    function show() {
      const ticks = loadTicks(ctx, trip.code);
      count.textContent = countWords(list, ticks);
      fill(sheet, printSheet(trip, list, ticks));
    }

    const ticks = loadTicks(ctx, trip.code);
    const boxes = list.map((item) => {
      const words = itemWords(item);
      return tickBox({ id: `pack-${item.id}`, label: words.label, hint: words.hint, checked: ticks.includes(item.id) });
    });
    const form = h('form', { id: 'form-pack', class: 'stack pack-list', novalidate: true }, boxes);
    form.addEventListener('submit', (event) => event.preventDefault()); // nothing to send
    form.addEventListener('change', (event) => {
      const id = event.target.id?.replace(/^pack-/, '');
      if (!list.some((item) => item.id === id)) return;
      // Only the ticks are saved. The trip is not touched.
      if (!ctx.keys.set(SAVED_KEY, withTick(ctx.keys.get(SAVED_KEY), trip.code, id, event.target.checked))) {
        ctx.showAlert('common.saveFailed');
      }
      show();
    });

    show();
    return [
      h('div', { class: 'sky' }, h('h1', {}, say('title')), count),
      h('div', { class: 'panel' }, h('div', { class: 'stack' },
        h('p', {}, say('lede')),
        form,
        promiseCard(ctx, trip),
        h('p', { class: 'safety' }, icon('warn'), h('span', {}, reminderWords())),
        button({ id: 'pack-print', label: say('print'), kind: 'soft', iconName: 'print', onClick: () => window.print() }),
        button({ id: 'pack-back', label: say('back'), kind: 'soft', iconName: 'back', onClick: () => (ctx.back ? ctx.back('camp') : ctx.go('camp')) }))),
      sheet,
    ];
  },
};

// On the Camp tab, only with a trip: the bag promise.
const promiseWidget = {
  id: 'pack-promise',
  render: (ctx) => (ctx.trip?.code ? promiseCard(ctx, ctx.trip) : null),
};

// On the Camp tab: a big card "Packing list / 4 of 6 packed" that opens #pack.
const campWidget = {
  id: 'pack-camp',
  render(ctx) {
    const list = packList(ctx.trip);
    if (!list) return null;
    const ticks = loadTicks(ctx, ctx.trip.code);
    return h('a', { class: 'pack-card', id: 'pack-camp-link', href: '#pack', 'aria-label': campWords(list, ticks) },
      icon('check', { className: 'pack-card-icon' }),
      h('span', { class: 'pack-card-words' }, h('b', {}, say('title')), h('span', {}, countWords(list, ticks))),
      icon('arrow', { className: 'pack-card-go' }));
  },
};

// On the Plan tab, under the weather: a link that looks like a big button
// (a link, so it can never send the plan form), only once there is a trip.
const planWidget = {
  id: 'pack-plan',
  render(ctx) {
    if (!packList(ctx.trip)) return null;
    return h('a', { class: 'btn btn-quiet pack-plan-btn', id: 'pack-plan-link', href: '#pack' },
      icon('check'), h('span', { class: 'btn-label' }, say('planLink')), icon('arrow'));
  },
};

export default {
  id: 'pack',
  strings: { en, ar },
  styles: [new URL('./pack.css', import.meta.url).href],
  screens: [packScreen],
  menuItems: [{ screen: 'pack', iconName: 'check', labelKey: 'pack.menu' }],
  campWidgets: [promiseWidget, campWidget],
  planWidgets: [planWidget],
  sources: [{
    value: SPARE_BAGS,
    labelKey: 'pack.src.bags.label',
    valueKey: 'pack.src.bags.value',
    noteKey: 'pack.src.bags.note',
    source: 'Refill Camp team',
    where: 'Our own rule: one rubbish bag for each day of the trip, plus one spare',
    checked: '2026-12-13',
    basis: 'team choice',
  }],
};

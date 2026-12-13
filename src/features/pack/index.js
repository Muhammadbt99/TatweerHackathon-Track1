// PACKING LIST (#pack, "Packing list" in the menu). A short list to tick
// before the trip: the big jugs, the pump, the cups, rubbish bags and shade
// for the jugs, then anything the family adds themselves ("Add your own"). The Camp tab shows "Packing list: 4 of 6 packed", and the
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
import {
  SAVED_KEY, OWN_KEY, OWN_MAX, OWN_LENGTH, say, packList, itemWords, reminderWords, ticksFor, withTick, countWords, campWords,
  ownItems, withOwn, withoutOwn, cleanText, normalizeOwn,
} from './list.js';

const loadTicks = (ctx, code) => ticksFor(ctx.keys.get(SAVED_KEY), code);

// The planned things and then the family's own, or null with no plan yet.
function fullList(ctx, trip) {
  const planned = packList(trip);
  return planned && [...planned, ...ownItems(ctx.keys.get(OWN_KEY))];
}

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
  // Keeps the picture it was opened from: night from the Camp tab, morning
  // from the Plan tab.
  time: 'same',
  titleKey: 'pack.title',

  render(ctx) {
    const trip = ctx.state.trip;
    let list = fullList(ctx, trip);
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

    const form = h('form', { id: 'form-pack', class: 'stack pack-list', novalidate: true });
    // One row per thing. The family's own things have a remove button.
    function drawList() {
      const ticks = loadTicks(ctx, trip.code);
      fill(form, list.map((item) => {
        const words = itemWords(item);
        const box = tickBox({ id: `pack-${item.id}`, label: words.label, hint: words.hint, checked: ticks.includes(item.id) });
        if (!item.own) return box;
        return h('div', { class: 'pack-own-row' }, box,
          h('button', {
            type: 'button', class: 'pack-own-remove', id: `pack-remove-${item.id}`,
            'aria-label': say('own.remove', { item: item.text }), on: { click: () => removeOwn(item.id) },
          }, icon('trash')));
      }));
    }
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

    // "Add your own": a text box and a button, under the list.
    const ownInput = h('input', {
      type: 'text', id: 'pack-own-text', maxlength: OWN_LENGTH, dir: 'auto', autocomplete: 'off',
      placeholder: say('own.placeholder'), 'aria-describedby': 'pack-own-note',
    });
    // Empty until there is something to say (added, removed, already there).
    const ownNote = h('p', { class: 'hint', id: 'pack-own-note', 'aria-live': 'polite' });
    const ownForm = h('form', { class: 'pack-own', id: 'form-pack-own', novalidate: true },
      h('label', { class: 'field-label', for: 'pack-own-text' }, say('own.label')),
      h('div', { class: 'pack-own-line' }, ownInput,
        button({ id: 'pack-own-add', label: say('own.add'), kind: 'soft', iconName: 'plus', type: 'submit' })),
      ownNote);
    ownForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const saved = ctx.keys.get(OWN_KEY);
      const text = cleanText(ownInput.value);
      if (!text) { ownNote.textContent = say('own.empty'); ownInput.focus(); return; }
      const next = withOwn(saved, text);
      if (!next) {
        ownNote.textContent = normalizeOwn(saved).length >= OWN_MAX ? say('own.full', { n: OWN_MAX }) : say('own.twice');
        return;
      }
      if (!ctx.keys.set(OWN_KEY, next)) { ctx.showAlert('common.saveFailed'); return; }
      ownInput.value = '';
      ownNote.textContent = say('own.added', { item: text });
      redraw();
      ownInput.focus();
    });
    function removeOwn(id) {
      const gone = normalizeOwn(ctx.keys.get(OWN_KEY)).find((row) => row.id === id);
      if (!ctx.keys.set(OWN_KEY, withoutOwn(ctx.keys.get(OWN_KEY), id))) { ctx.showAlert('common.saveFailed'); return; }
      ownNote.textContent = say('own.removed', { item: gone?.text ?? '' });
      redraw();
      ownInput.focus();
    }
    function redraw() {
      list = fullList(ctx, trip);
      drawList();
      show();
    }

    drawList();
    show();
    return [
      h('div', { class: 'sky' }, h('h1', {}, say('title')), count),
      h('div', { class: 'panel' }, h('div', { class: 'stack' },
        h('p', {}, say('lede')),
        form,
        ownForm,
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
    const list = fullList(ctx, ctx.trip);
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

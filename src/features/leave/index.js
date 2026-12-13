// BEFORE YOU DRIVE HOME: a leave-no-trace check on the Camp tab. A small
// card ("3 of 7 done") opens a sheet with short items to tick before the
// family leaves the camp spot: rubbish, food, fire, nothing buried, tracks,
// one last walk, jugs. Each item rests on a source, listed at the bottom
// (see leave.js); the one that doesn't is marked as a team choice.
//
// Files in this folder:
//   leave.js  the items, the sources and the saved ticks (tested)
//
// It never changes the trip, the counters or the claim, and never stops
// "Finish the trip". Ticks are saved with ctx.keys under "leave", for the
// current trip code only, so a new trip starts with nothing ticked. Example
// mode (?demo=1) keeps ticks in memory (ctx.keys never writes then).

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { tickBox } from '../../ui/components.js';
import { openSheet } from '../../ui/sheet.js';
import { t, formatNumber, formatDate } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { bagsToPack, loadBags, saveBags, allBagsBack } from '../pack/bags.js';
import { ITEMS, SOURCES, loadTicks, saveTick, allDone } from './leave.js';

// This feature's words. Keys are written without "leave." so the core
// check on t('...') keys (which only knows registered features) skips them;
// tests/leave.test.js checks every say('...') key instead.
export const say = (key, vars) => t(`leave.${key}`, vars);

// "3 of 7 done", or the thank-you once every item is ticked.
export function countText(ticked) {
  if (allDone(ticked)) return say('cardDone');
  return say('count', { done: formatNumber(ticked.length, 0), total: formatNumber(ITEMS.length, 0) });
}

function sourceList() {
  return h('div', { class: 'leave-sources' },
    h('h3', {}, say('sources')),
    h('ul', {}, SOURCES.map((s) => h('li', {},
      h('a', { class: 'link', href: s.url, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr', lang: 'en' }, s.title),
      h('span', { class: 'hint', dir: 'ltr', lang: 'en' }, s.site),
      h('span', { class: 'hint' }, say('checked', { date: formatDate(s.checked) }))))),
    h('p', { class: 'hint' }, say('teamChoice')));
}

// "Bags in the car: 2 of 3 packed" with a small [-] N [+]. The tick above it
// stays the family's own call. Nothing here when the trip has no days.
function bagsStepper(ctx, code) {
  const packed = bagsToPack(ctx.trip?.plan?.days);
  if (packed === null) return null;
  const line = h('p', { class: 'leave-bags-line', 'aria-live': 'polite' });
  const thanks = h('p', { class: 'leave-bags-thanks', role: 'status' });
  const minus = h('button', { type: 'button', class: 'stepper-btn', id: 'leave-bags-less', 'aria-label': say('bags.less') }, icon('minus'));
  const plus = h('button', { type: 'button', class: 'stepper-btn', id: 'leave-bags-more', 'aria-label': say('bags.more') }, icon('plus'));
  const number = h('output', { class: 'leave-bags-number', id: 'leave-bags-number' });
  function show() {
    const { back } = loadBags(ctx.keys, code, packed);
    number.textContent = formatNumber(back, 0);
    line.textContent = say('bags.line', { back: formatNumber(back, 0), total: formatNumber(packed, 0) });
    minus.setAttribute('aria-disabled', String(back <= 0));
    plus.setAttribute('aria-disabled', String(back >= packed));
    thanks.textContent = allBagsBack(back, packed) ? say('bags.thanks') : '';
    thanks.hidden = !thanks.textContent;
  }
  function move(delta) {
    const { back } = loadBags(ctx.keys, code, packed);
    if (!saveBags(ctx.keys, code, { back: back + delta }, packed)) ctx.toast(say('saveFailed'));
    show();
  }
  minus.addEventListener('click', () => move(-1));
  plus.addEventListener('click', () => move(1));
  show();
  return h('div', { class: 'leave-bags' }, line, h('div', { class: 'leave-bags-stepper' }, minus, number, plus), thanks);
}

async function openCheck(ctx, code) {
  await openSheet({
    title: say('title'),
    className: 'leave-sheet',
    render: () => {
      const done = h('p', { class: 'leave-done', role: 'status' });
      const showDone = () => {
        const all = allDone(loadTicks(ctx.keys, code));
        done.textContent = all ? say('done') : '';
        done.hidden = !all;
      };
      const ticked = loadTicks(ctx.keys, code);
      const list = h('ul', { class: 'leave-list' }, ITEMS.map((item) => {
        const box = tickBox({ id: `leave-${item.id}`, label: say(`item.${item.id}`), hint: say(`why.${item.id}`), checked: ticked.includes(item.id) });
        const input = box.querySelector('input');
        input.addEventListener('change', () => {
          if (!saveTick(ctx.keys, code, item.id, input.checked)) {
            input.checked = !input.checked;
            ctx.toast(say('saveFailed'));
          }
          showDone();
        });
        return h('li', {}, box, item.id === 'rubbish' && bagsStepper(ctx, code));
      }));
      showDone();
      return [h('p', {}, say('intro')), list, done, sourceList()];
    },
  });
}

function renderCard(ctx) {
  const code = ctx.trip?.code;
  if (!code) return null;
  const count = h('span', { class: 'leave-count', id: 'leave-count' }, countText(loadTicks(ctx.keys, code)));
  return h('button', {
    type: 'button', class: 'leave-card', id: 'leave-open', 'aria-describedby': 'leave-count',
    on: {
      click: async () => {
        await openCheck(ctx, code);
        count.textContent = countText(loadTicks(ctx.keys, code));
      },
    },
  },
  icon('tent', { className: 'leave-icon' }),
  h('span', { class: 'leave-words' }, h('b', {}, say('title')), count),
  icon('arrow', { className: 'leave-go' }));
}

export default {
  id: 'leave',
  strings: { en, ar },
  styles: [new URL('./leave.css', import.meta.url).href],
  campWidgets: [{ id: 'leave', render: renderCard }],
};

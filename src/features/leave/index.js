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
import { tickBox, button } from '../../ui/components.js';
import { openSheet } from '../../ui/sheet.js';
import { t, formatNumber } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { bagsToPack, loadBags, saveBags, allBagsBack } from '../pack/bags.js';
import { ITEMS, SOURCES, loadTicks, saveTick, allDone } from './leave.js';
import { loadRecord, saveRecord, tripBadges } from './record.js';
import { shrinkPhoto } from './photo.js';
import { badgeList } from './badges.js';

// This feature's words. Keys are written without "leave." so the core
// check on t('...') keys (which only knows registered features) skips them;
// tests/leave.test.js checks every say('...') key instead.
export const say = (key, vars) => t(`leave.${key}`, vars);

// "3 of 7 done", or the thank-you once every item is ticked.
export function countText(ticked) {
  if (allDone(ticked)) return say('cardDone');
  return say('count', { done: formatNumber(ticked.length, 0), total: formatNumber(ITEMS.length, 0) });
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
    saveRecord(ctx.keys, code, { bagsHome: allBagsBack(loadBags(ctx.keys, code, packed).back, packed) });
    show();
  }
  minus.addEventListener('click', () => move(-1));
  plus.addEventListener('click', () => move(1));
  show();
  const root = h('div', { class: 'leave-bags' }, line, h('div', { class: 'leave-bags-stepper' }, minus, number, plus), thanks);
  // Ticking "every bag is in the car" means every bag: fill the count too,
  // so the page never says "All done" next to "0 of 3 packed".
  const fillUp = () => move(packed - loadBags(ctx.keys, code, packed).back);
  return { root, fillUp };
}

// Where the bags go once they are in the car. There is no published map of
// bins for campers, so: the rule (no rubbish out of the car, with the
// police fine) and a map search the family opens themselves. The search
// words go to the map site only when they tap it; no location is added here.
function dropHelp() {
  const href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(say('drop.query'))}`;
  return h('div', { class: 'leave-drop', id: 'leave-drop' },
    h('p', { class: 'leave-drop-title' }, say('drop.title')),
    h('p', {}, say('drop.how')),
    h('p', { class: 'hint' }, say('drop.fine')),
    h('a', { class: 'btn btn-soft leave-drop-map', id: 'leave-drop-map', href, target: '_blank', rel: 'noopener noreferrer' },
      icon('globe'), h('span', { class: 'btn-label' }, say('drop.map'))));
}

// "Leave it clean": one photo of the empty camp spot, kept on this phone.
function photoBox(ctx, code) {
  const box = h('section', { class: 'leave-photo', id: 'leave-photo', 'aria-labelledby': 'leave-photo-title' });
  const input = h('input', { type: 'file', accept: 'image/*', capture: 'environment', id: 'leave-photo-input', class: 'visually-hidden' });
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const photo = await shrinkPhoto(file);
      if (!saveRecord(ctx.keys, code, { photo, photoAt: new Date().toISOString() })) ctx.toast(say('photo.saveFailed'));
    } catch {
      ctx.toast(say('photo.failed'));
    }
    show();
  });
  function show() {
    const { photo } = loadRecord(ctx.keys, code);
    box.replaceChildren(
      h('h3', { id: 'leave-photo-title' }, say('photo.title')),
      photo
        ? h('img', { class: 'leave-photo-img', id: 'leave-photo-img', src: photo, alt: say('photo.alt') })
        : h('p', { class: 'hint' }, say('photo.why')),
      input,
      button({ id: 'leave-photo-take', kind: 'soft', iconName: 'picture', label: say(photo ? 'photo.again' : 'photo.take'), onClick: () => input.click() }),
      h('p', { class: 'hint' }, icon('lock'), h('span', {}, say('photo.private'))));
  }
  show();
  return box;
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
      const bags = bagsStepper(ctx, code);
      const list = h('ul', { class: 'leave-list' }, ITEMS.map((item) => {
        const box = tickBox({ id: `leave-${item.id}`, label: say(`item.${item.id}`), hint: say(`why.${item.id}`), checked: ticked.includes(item.id) });
        const input = box.querySelector('input');
        input.addEventListener('change', () => {
          if (!saveTick(ctx.keys, code, item.id, input.checked)) {
            input.checked = !input.checked;
            ctx.toast(say('saveFailed'));
          }
          if (item.id === 'rubbish' && input.checked) bags?.fillUp();
          saveRecord(ctx.keys, code, { checkDone: allDone(loadTicks(ctx.keys, code)) });
          showDone();
        });
        return h('li', {}, box, item.id === 'rubbish' && [bags?.root, dropHelp()]);
      }));
      showDone();
      return [h('p', {}, say('intro')), list, done, photoBox(ctx, code)];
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

// On the Result tab: this trip's badges and its "leave it clean" photo.
function renderResult(ctx) {
  const code = ctx.trip?.code;
  if (!code) return null;
  const record = loadRecord(ctx.keys, code);
  const badges = tripBadges(ctx.results ?? null, record);
  if (badges.length === 0 && !record.photo) return null;
  return h('section', { class: 'leave-result stack', id: 'leave-result', 'aria-labelledby': 'leave-result-title' },
    h('h2', { id: 'leave-result-title' }, say('badge.title')),
    badges.length > 0 && badgeList(badges),
    record.photo && h('img', { class: 'leave-photo-img', src: record.photo, alt: say('photo.alt') }));
}

export default {
  id: 'leave',
  strings: { en, ar },
  styles: [new URL('./leave.css', import.meta.url).href],
  campWidgets: [{ id: 'leave', render: renderCard }],
  resultsWidgets: [{ id: 'leave-result', render: renderResult }],
  // The checklist's sources are on the Numbers and sources page, not in the
  // sheet, so packing up stays short. The last item is a team choice.
  sources: SOURCES.map((s) => ({
    labelKey: `leave.src.${s.id}`,
    valueKey: 'leave.src.value',
    source: `${s.title} (${s.site})`,
    url: s.url,
    where: 'Advice for desert campers, used for the "Before you drive home" list',
    checked: s.checked,
    basis: 'source',
  })),
};

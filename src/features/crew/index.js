// CAMP CREW: small camp jobs for the children.
//   Camp tab    a card that opens five jobs to tick when they are done.
//   Result tab  "Camp crew: 3 of 5 jobs done", only when one is done.
//
// It never asks who did a job, and it never changes the trip, the counts or
// the result. Safety comes first in the words: children never lift a full
// jug or touch fire, glass or unknown rubbish, and the last look is with an
// adult. The rules are in crew.js.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button, tickBox } from '../../ui/components.js';
import { openSheet } from '../../ui/sheet.js';
import { t, formatNumber } from '../../strings.js';
import { SAVED_KEY, JOBS, jobsDone, withJob } from './crew.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const say = (key, vars) => t(`crew.${key}`, vars);
const counts = (done) => ({ done: formatNumber(done.length, 0), total: formatNumber(JOBS.length, 0) });
const load = (ctx) => jobsDone(ctx.keys.get(SAVED_KEY), ctx.trip);

// The line under the card's title.
export const cardLine = (done) => (done.length > 0 ? say('count', counts(done)) : say('none'));

function openCrew(ctx) {
  return openSheet({
    title: say('title'),
    render: (close) => {
      const done = load(ctx);
      return [
        h('p', {}, say('intro')),
        h('p', { class: 'crew-safe', id: 'crew-safe' }, icon('warn'), h('span', {}, say('safe'))),
        h('ul', { class: 'crew-list' }, JOBS.map((job) => {
          const box = tickBox({ id: `crew-${job}`, label: say(`job.${job}`), hint: say(`what.${job}`), checked: done.includes(job) });
          const input = box.querySelector('input');
          input.addEventListener('change', () => {
            const next = withJob(ctx.keys.get(SAVED_KEY), ctx.trip, job, input.checked);
            if (next && ctx.keys.set(SAVED_KEY, next)) return;
            input.checked = !input.checked;
            ctx.toast(t('common.saveFailed'));
          });
          return h('li', {}, box);
        })),
        h('p', { class: 'hint' }, say('honest')),
        button({ id: 'crew-close', label: t('common.close'), kind: 'soft', onClick: () => close() }),
      ];
    },
  });
}

// The Camp tab card looks like the other cards there (leave.css).
function renderCard(ctx) {
  const { trip } = ctx;
  if (!trip?.code || (trip.end && !ctx.isDemo)) return null;
  const line = h('span', { class: 'leave-count', id: 'crew-line' }, cardLine(load(ctx)));
  return h('button', {
    type: 'button', class: 'leave-card', id: 'crew-open', 'aria-describedby': 'crew-line',
    on: { click: async () => { await openCrew(ctx); line.textContent = cardLine(load(ctx)); } },
  },
  icon('check', { className: 'leave-icon' }),
  h('span', { class: 'leave-words' }, h('b', {}, say('title')), line),
  icon('arrow', { className: 'leave-go' }));
}

function renderResult(ctx) {
  const done = load(ctx);
  if (done.length === 0) return null;
  return h('section', { class: 'crew-result', id: 'crew-result' }, icon('check'),
    h('p', {}, h('b', {}, say('result', counts(done)))));
}

export default {
  id: 'crew',
  strings: { en, ar },
  styles: [new URL('./crew.css', import.meta.url).href],
  campWidgets: [{ id: 'crew-camp', order: -5, render: renderCard }],
  resultsWidgets: [{ id: 'crew-result', order: -14, render: renderResult }],
};

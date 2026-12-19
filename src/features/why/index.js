// "WHY DID WE OPEN ONE?": one loop over two trips.
//   Camp tab    after a tap on the small bottle, one question with five
//               answers. Nobody has to answer, and it covers nothing.
//   Result tab  the reasons, and one thing to change next time.
//   Plan tab    that one change, when the next trip is planned.
//   Result tab  next time: how often that reason came up, then and now.
//
// Everything stays on this phone (ctx.keys). It never changes the trip, the
// counts or the result. The rules are in why.js.

import { h, fill } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { t, formatNumber } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { SAVED_KEY, REASONS, withReason, withPick, trimmed, tripWhy, lastTripForPlan, didItWork } from './why.js';

const say = (key, vars) => t(`why.${key}`, vars);
const num = (n) => formatNumber(n, 0);
const load = (ctx) => ctx.keys.get(SAVED_KEY);

// --- Camp tab ---------------------------------------------------------------------------

function renderCamp(ctx) {
  const { trip } = ctx;
  if (!trip?.code || (trip.end && !ctx.isDemo)) return null;
  const box = h('section', { class: 'why-camp', id: 'why-camp', 'aria-label': say('ask'), hidden: true });

  // On a small phone the question can be under the tab bar. It scrolls into
  // view only after the tapping stops, so the big buttons never move away
  // from a finger.
  let wait;
  const reveal = () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (!box.isConnected || box.hidden) return;
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      box.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }, 900);
  };
  // For each bottle tapped since this screen opened: did it get a reason?
  const answered = [];
  const hide = () => { box.hidden = true; box.replaceChildren(); };
  const note = (reason) => {
    // Keep the box as tall as it was for a moment, so the second tap of a
    // double tap lands on it and not on the card that would slide up.
    box.style.minBlockSize = `${box.offsetHeight}px`;
    setTimeout(() => { box.style.minBlockSize = ''; }, 700);
    const line = h('p', { class: 'why-note', id: 'why-note', tabindex: '-1' }, icon('check'), h('span', {}, say(`now.${reason}`)));
    fill(box, line);
    line.focus({ preventScroll: true });
  };
  const ask = () => {
    box.hidden = false;
    fill(box,
      h('p', { class: 'why-ask' }, h('b', {}, say('ask')), ' ', h('span', {}, say('optional'))),
      h('div', { class: 'why-chips' }, REASONS.map((reason) => h('button', {
        type: 'button', class: 'why-chip', id: `why-${reason}`,
        on: {
          click: () => {
            const next = withReason(load(ctx), trip, reason);
            if (next && !ctx.keys.set(SAVED_KEY, next)) { ctx.showAlert('common.saveFailed'); return; }
            if (next) answered[answered.length - 1] = true;
            note(reason);
          },
        },
      }, say(`reason.${reason}`)))));
    reveal();
  };

  ctx.onCampTap?.(({ key, delta }) => {
    if (key !== 'bottlesOpened') return;
    if (delta > 0) { answered.push(false); ask(); }
    else {
      ctx.keys.set(SAVED_KEY, trimmed(load(ctx), trip, answered.pop() === true));
      hide();
    }
  });
  return box;
}

// --- Result tab -------------------------------------------------------------------------

function renderResult(ctx) {
  const { trip } = ctx;
  const why = tripWhy(load(ctx), trip);
  const worked = didItWork(load(ctx), ctx.state);
  if (!why && !worked) return null;

  const fix = h('p', { class: 'why-fix', id: 'why-fix', role: 'status' });
  const showFix = (reason) => fill(fix, h('b', {}, say('next')), ' ', say(`fix.${reason}`));

  let list = null;
  if (why) {
    showFix(why.reason);
    list = h('fieldset', { class: 'why-rows' },
      h('legend', { class: 'visually-hidden' }, say('pick')),
      why.rows.map(({ reason, n }) => {
        const input = h('input', { type: 'radio', name: 'why-pick', id: `why-pick-${reason}`, value: reason, checked: reason === why.reason });
        input.addEventListener('change', () => {
          const next = withPick(load(ctx), trip, reason);
          if (!next || !ctx.keys.set(SAVED_KEY, next)) { ctx.toast(t('common.saveFailed')); return; }
          showFix(reason);
        });
        return h('label', { class: 'why-row' }, input,
          h('span', { class: 'why-row-words' }, say(`reason.${reason}`)),
          h('span', { class: 'why-bar', 'aria-hidden': 'true' }, h('span', { style: { 'inline-size': `${Math.round((100 * n) / why.rows[0].n)}%` } })),
          h('b', { class: 'why-row-n' }, num(n)));
      }));
  }
  return h('section', { class: 'why-result stack', id: 'why-result', 'aria-labelledby': 'why-result-title' },
    h('h2', { id: 'why-result-title' }, say('title')),
    worked && h('p', { class: 'why-worked', id: 'why-worked' },
      say('worked', { reason: say(`reason.${worked.reason}`), before: num(worked.before), now: num(worked.now) }),
      worked.noReason > 0 && [' ', say('noReason', { n: num(worked.noReason) })]),
    why && [
      h('p', { class: 'hint' }, say('noted', { n: num(why.noted), all: num(why.bottles) })),
      list, fix,
      h('p', { class: 'hint' }, say('onPlan'))]);
}

// --- Plan tab ---------------------------------------------------------------------------

function renderPlan(ctx) {
  const last = lastTripForPlan(ctx.state);
  const why = tripWhy(load(ctx), last);
  if (!why) return null;
  return h('section', { class: 'why-plan', id: 'why-plan', 'aria-labelledby': 'why-plan-title' },
    icon('undo', { className: 'why-plan-icon' }),
    h('div', {},
      h('b', { id: 'why-plan-title' }, say('planTitle')),
      h('p', {}, say(`fix.${why.reason}`)),
      h('p', { class: 'hint' }, say('planWhy', { reason: say(`reason.${why.reason}`), n: num(why.n), all: num(why.bottles) }))));
}

export default {
  id: 'why',
  strings: { en, ar },
  styles: [new URL('./why.css', import.meta.url).href],
  tapWidgets: [{ id: 'why-camp', render: renderCamp }],
  planWidgets: [{ id: 'why-plan', order: -20, render: renderPlan }],
  resultsWidgets: [{ id: 'why-result', order: -15, render: renderResult }],
};

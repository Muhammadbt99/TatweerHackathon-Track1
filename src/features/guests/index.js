// GUEST NIGHT: visitors are when the small bottles come out.
//   Plan tab    "Guests visiting" (src/screens/plan.js) adds their water.
//   Packing     one spare cup for each guest (src/features/pack/list.js).
//   Camp tab    this card: a welcome message to send, and "how many came".
//   Result tab  "You hosted 3 guests", and the small bottles noted for guests.
//
// The message only says there is water and cups for everyone. It never tells
// a guest what not to bring. The family sends it themselves.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button, stepper } from '../../ui/components.js';
import { openSheet } from '../../ui/sheet.js';
import { sendText } from '../../ui/send.js';
import { readWholeNumber, setFieldError } from '../../ui/forms.js';
import { LIMITS } from '../../constants.js';
import { t, plural, formatNumber } from '../../strings.js';
import { SAVED_KEY as WHY_KEY, readRecord } from '../why/why.js';
import { SAVED_KEY, guestsCame, withGuests } from './guests.js';
import en from './strings.en.js';
import ar from './strings.ar.js';

const say = (key, vars) => t(`guests.${key}`, vars);

// The line under the card's title.
export function cardLine(came, planned) {
  if (came !== null) return say('came', { n: formatNumber(came, 0) });
  if (planned > 0) return say('planned', { n: formatNumber(planned, 0) });
  return say('none');
}

function openGuests(ctx) {
  return openSheet({
    title: say('title'),
    render: (close) => {
      const planned = ctx.trip.plan?.guests ?? 0;
      const count = stepper({ id: 'guests-number', label: say('howMany'), value: guestsCame(ctx.keys.get(SAVED_KEY), ctx.trip) ?? planned, ...LIMITS.guests, maxLength: 2, iconName: 'people' });
      return [
        h('p', { class: 'guests-tip' }, icon('jug'), h('span', {}, say('tip'))),
        h('blockquote', { class: 'guests-message', id: 'guests-message' }, say('message')),
        button({ id: 'guests-send', label: say('send'), kind: 'soft', iconName: 'share', onClick: () => sendText(ctx, say('message')) }),
        count.root,
        button({
          id: 'guests-save', label: say('save'), iconEnd: 'check',
          onClick: () => {
            const read = readWholeNumber(count.input, LIMITS.guests, {});
            setFieldError(count.input, read.error ?? null);
            if (read.error) { count.input.focus(); return; }
            const next = withGuests(ctx.keys.get(SAVED_KEY), ctx.trip, read.value);
            if (!next || !ctx.keys.set(SAVED_KEY, next)) { ctx.toast(t('common.saveFailed')); return; }
            close();
          },
        }),
      ];
    },
  });
}

// The Camp tab card looks like the other cards there (leave.css).
function renderCard(ctx) {
  const { trip } = ctx;
  if (!trip?.code || (trip.end && !ctx.isDemo)) return null;
  const words = () => cardLine(guestsCame(ctx.keys.get(SAVED_KEY), trip), trip.plan?.guests ?? 0);
  const line = h('span', { class: 'leave-count', id: 'guests-line' }, words());
  return h('button', {
    type: 'button', class: 'leave-card', id: 'guests-open', 'aria-describedby': 'guests-line',
    on: { click: async () => { await openGuests(ctx); line.textContent = words(); } },
  },
  icon('people', { className: 'leave-icon' }),
  h('span', { class: 'leave-words' }, h('b', {}, say('title')), line),
  icon('arrow', { className: 'leave-go' }));
}

function renderResult(ctx) {
  const n = guestsCame(ctx.keys.get(SAVED_KEY), ctx.trip);
  if (!n) return null;
  const forGuests = readRecord(ctx.keys.get(WHY_KEY), ctx.trip).list.filter((r) => r === 'guests').length;
  return h('section', { class: 'guests-result', id: 'guests-result' }, icon('people'),
    h('p', {}, h('b', {}, plural('guests.hosted', n)),
      forGuests > 0 && [' ', h('span', {}, say('bottles', { n: formatNumber(forGuests, 0) }))]));
}

export default {
  id: 'guests',
  strings: { en, ar },
  styles: [new URL('./guests.css', import.meta.url).href],
  campWidgets: [{ id: 'guests-camp', order: -10, render: renderCard }],
  resultsWidgets: [{ id: 'guests-result', order: -16, render: renderResult }],
};

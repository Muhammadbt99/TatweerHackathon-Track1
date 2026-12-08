// Screen 4: On the trip (#trip). Two big counters that save on every tap:
// "Small plastic WATER bottle opened" and "Filled a cup or bottle from a
// big jug". Each one shows the total so far and today's taps.
// It is used outdoors, often by kids, so the "Add one" buttons are huge and
// say what they do in words, not only with a + sign.

import { t, formatNumber } from '../strings.js';
import { tapCounter, todayCount, localDate } from '../trip.js';
import { DEMO_TODAY } from '../store.js';
import { h, fill } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { linkButton, note } from '../ui/components.js';
import { renderWidgets } from '../ui/features.js';
import { openedBottle, jugPour } from './trip-art.js';

const COUNTERS = [
  { key: 'bottlesOpened', id: 'bottles', labelKey: 'trip.bottleLabel', unitKey: 'trip.bottleUnit', drawing: openedBottle },
  { key: 'jugFills', id: 'jugs', labelKey: 'trip.jugLabel', unitKey: 'trip.jugUnit', drawing: jugPour },
];

// Restarts the little "bump" of the number, so every tap is felt.
// (The only animation on this screen; it is off when the phone asks for
// less motion, see trip.css.)
function bump(node) {
  node.classList.remove('is-bumped');
  void node.offsetWidth; // makes the browser notice, so the animation can start again
  node.classList.add('is-bumped');
}

export default {
  id: 'trip',
  titleKey: 'step.trip',
  needsTrip: true,

  render(ctx) {
    const trip = ctx.state.trip;
    const parts = {}; // for each counter: its total and its "today" line
    const widgets = h('div', { id: 'trip-widgets' });

    // Today's date on this phone. Example mode uses the example trip's last
    // day, so the "Today" line has something to show.
    const today = () => (ctx.isDemo ? DEMO_TODAY : localDate(new Date().toISOString()));

    function showCounts() {
      const day = today();
      for (const c of COUNTERS) {
        parts[c.key].total.textContent = formatNumber(trip.counters?.[c.key] ?? 0, 0);
        parts[c.key].today.textContent = t('trip.today', { n: formatNumber(todayCount(trip, c.key, day), 0) });
      }
      // Features' boxes are drawn again after every tap.
      fill(widgets, renderWidgets(ctx.features.tripWidgets, { ...ctx, trip }));
    }

    function tap(c, delta) {
      tapCounter(trip, c.key, delta, today());
      ctx.save(); // counts save instantly, on every tap
      showCounts();
      if (delta > 0) {
        bump(parts[c.key].total);
        // A tiny buzz on phones that can, so you feel the tap in bright sun.
        try { navigator.vibrate?.(12); } catch { /* not allowed here: fine */ }
      }
    }

    const counters = COUNTERS.map((c) => {
      const label = t(c.labelKey);
      const labelId = `t-${c.id}-label`;
      const total = h('output', { class: 'count', id: `t-${c.id}`, 'aria-live': 'polite', 'aria-labelledby': labelId });
      const todayLine = h('p', { class: 'count-today', id: `t-${c.id}-today` });
      parts[c.key] = { total, today: todayLine };
      return h('section', { class: ['counter', `counter-${c.id}`], id: `counter-${c.id}`, 'aria-labelledby': labelId },
        h('div', { class: 'counter-top' },
          h('div', { class: 'counter-art' }, c.drawing()),
          h('div', { class: 'counter-info' },
            h('h2', { class: 'counter-label', id: labelId }, label),
            h('p', { class: 'counter-score' }, total, h('span', { class: 'count-unit' }, t(c.unitKey))),
            todayLine)),
        // Undo is small and on the side; "Add one" is the big, easy one.
        h('div', { class: 'counter-actions' },
          h('button', {
            type: 'button', class: 'counter-btn counter-undo minus', 'aria-label': t('trip.remove', { label }),
            on: { click: () => tap(c, -1) },
          }, icon('minus'), h('span', {}, t('trip.undo'))),
          h('button', {
            type: 'button', class: 'counter-btn counter-add plus', 'aria-label': t('trip.add', { label }),
            on: { click: () => tap(c, 1) },
          }, icon('plus'), h('span', {}, t('trip.addOne')))));
    });
    showCounts();

    return [
      h('header', { class: 'screen-head' },
        h('h1', {}, t('trip.title')),
        h('p', { class: 'trip-info' },
          h('span', { class: 'trip-info-code' }, `${t('trip.code')}: `, h('strong', { id: 't-code', class: 'code' }, trip.code)),
          h('span', { id: 't-planned', class: 'trip-info-plan' }, icon('jug'), h('span', {}, t('trip.planned', {
            jugs: formatNumber(trip.planResult?.jugs ?? null, 0),
            litres: formatNumber(trip.planResult?.totalLitres ?? null),
          })))),
        h('p', { class: 'lede' }, t('trip.intro'))),
      h('div', { class: 'counters' }, counters),
      widgets,
      !trip.baseline && h('div', { id: 't-baseline-missing', class: 'missing-baseline' },
        note(t('trip.lastTripMissing'), { kind: 'warn' }),
        linkButton({ href: '#before', label: t('trip.lastTripLink') })),
      linkButton({ href: '#after', label: t('trip.finished'), kind: 'primary', iconEnd: 'arrow', className: 'trip-finished' }),
    ];
  },
};

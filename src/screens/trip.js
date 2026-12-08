// Screen 4: On the trip (#trip). Two big counters that save on every tap.

import { t, formatNumber } from '../strings.js';
import { LIMITS } from '../constants.js';
import { h, fill } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { linkButton, note } from '../ui/components.js';
import { renderWidgets } from '../ui/features.js';

const COUNTERS = [
  { key: 'bottlesOpened', id: 'bottles', labelKey: 'trip.bottleLabel', iconName: 'bottle' },
  { key: 'jugFills', id: 'jugs', labelKey: 'trip.jugLabel', iconName: 'jug' },
];

export default {
  id: 'trip',
  titleKey: 'step.trip',
  needsTrip: true,

  render(ctx) {
    const trip = ctx.state.trip;
    const outputs = {};
    const widgets = h('div', { id: 'trip-widgets' });

    function showCounts() {
      for (const c of COUNTERS) outputs[c.key].textContent = formatNumber(trip.counters[c.key] ?? 0, 0);
      const box = renderWidgets(ctx.features.tripWidgets, { ...ctx, trip });
      fill(widgets, box);
    }

    function tap(key, delta) {
      const current = Number.isInteger(trip.counters[key]) ? trip.counters[key] : 0;
      // Never below 0, never silly big.
      trip.counters[key] = Math.min(LIMITS.bottles.max, Math.max(0, current + delta));
      ctx.save(); // counts save instantly, on every tap
      showCounts();
    }

    const counters = COUNTERS.map((c) => {
      const label = t(c.labelKey);
      const labelId = `t-${c.id}-label`;
      outputs[c.key] = h('output', { class: 'count', id: `t-${c.id}`, 'aria-live': 'polite', 'aria-labelledby': labelId });
      return h('div', { class: ['counter', `counter-${c.id}`], id: `counter-${c.id}` },
        h('p', { class: 'counter-label', id: labelId }, icon(c.iconName), h('span', {}, label)),
        h('div', { class: 'counter-row' },
          h('button', {
            type: 'button', class: 'round-btn minus', 'aria-label': t('trip.remove', { label }),
            on: { click: () => tap(c.key, -1) },
          }, icon('minus')),
          outputs[c.key],
          h('button', {
            type: 'button', class: 'round-btn plus', 'aria-label': t('trip.add', { label }),
            on: { click: () => tap(c.key, 1) },
          }, icon('plus'))));
    });
    showCounts();

    return [
      h('header', { class: 'screen-head' },
        h('h1', {}, t('trip.title')),
        h('div', { class: 'card trip-info' },
          h('p', {}, `${t('trip.code')}: `, h('strong', { id: 't-code', class: 'code' }, trip.code)),
          h('p', { id: 't-planned' }, t('trip.planned', {
            jugs: formatNumber(trip.planResult?.jugs ?? null, 0),
            litres: formatNumber(trip.planResult?.totalLitres ?? null),
          }))),
        h('p', { class: 'lede' }, t('trip.intro'))),
      counters,
      widgets,
      !trip.baseline && h('div', { id: 't-baseline-missing', class: 'missing-baseline' },
        note(t('trip.lastTripMissing'), { kind: 'warn' }),
        linkButton({ href: '#before', label: t('trip.lastTripLink') })),
      linkButton({ href: '#after', label: t('trip.finished'), kind: 'primary', iconEnd: 'arrow' }),
    ];
  },
};

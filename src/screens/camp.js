// The Camp tab: a starry night with two big things to tap. Kids use this,
// so the pictures and the numbers say everything. Every tap is saved.

import { t, formatNumber } from '../strings.js';
import { tapCounter, localDate } from '../trip.js';
import { DEMO_TODAY } from '../store.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button } from '../ui/components.js';
import { jugPour, bottlePop } from '../scene/tap-art.js';
import { finishTrip } from './finish-sheet.js';
import { renderWidgets } from '../ui/features.js';

const COUNTERS = [
  { key: 'jugFills', id: 'jug', labelKey: 'camp.jug', art: jugPour },
  { key: 'bottlesOpened', id: 'bottle', labelKey: 'camp.bottle', art: bottlePop },
];

// Starts a short animation again from the beginning (see screens.css).
function play(node, className) {
  node.classList.remove(className);
  node.getBoundingClientRect();
  node.classList.add(className);
}

export default {
  id: 'camp',
  time: 'night',
  titleKey: 'tab.camp',

  scene(ctx) {
    const trip = ctx.state.trip;
    ctx.scene.setCamp({ people: trip?.plan?.people ?? 3, bottles: trip?.counters?.bottlesOpened ?? 0 });
  },

  render(ctx) {
    const trip = ctx.state.trip;
    if (!trip) {
      return [
        h('div', { class: 'sky' }, h('h1', {}, t('camp.emptyTitle'))),
        h('div', { class: 'panel is-open' }, button({ label: t('camp.emptyButton'), iconEnd: 'arrow', onClick: () => ctx.go('plan') })),
      ];
    }

    // Example mode uses the example trip's last day.
    const today = () => (ctx.isDemo ? DEMO_TODAY : localDate(new Date().toISOString()));

    const cards = COUNTERS.map((c) => {
      const label = t(c.labelKey);
      const number = h('output', { class: 'tap-number', id: `t-${c.id}`, 'aria-live': 'polite' });
      const art = h('span', { class: 'tap-art' }, c.art());
      const undo = h('button', { type: 'button', class: 'tap-undo', id: `t-${c.id}-undo`, 'aria-label': t('camp.undoLabel', { label }), on: { click: () => tap(-1) } }, icon('undo'));

      function show() {
        const total = trip.counters?.[c.key] ?? 0;
        number.textContent = formatNumber(total, 0);
        undo.disabled = total === 0;
      }
      function tap(delta) {
        tapCounter(trip, c.key, delta, today());
        ctx.save(); // saved straight away, on every tap
        show();
        if (c.key === 'bottlesOpened') ctx.scene.setCampBottles({ people: trip.plan?.people ?? 3, bottles: trip.counters.bottlesOpened });
        if (delta > 0) {
          play(art, 'is-tapped');
          play(number, 'is-bumped');
          // A tiny buzz on phones that can, so you feel the tap.
          try { navigator.vibrate?.(12); } catch { /* not allowed here: fine */ }
        }
      }
      show();
      return h('div', { class: ['tap', `tap-${c.id}`] },
        h('button', { type: 'button', class: 'tap-button', id: `t-${c.id}-add`, 'aria-label': t('camp.add', { label }), on: { click: () => tap(1) } },
          h('span', { class: 'tap-plus', 'aria-hidden': 'true' }, icon('plus')),
          art,
          number,
          h('span', { class: 'tap-name', 'aria-hidden': 'true' }, label)),
        undo);
    });

    return [
      h('div', { class: 'sky' }, h('h1', {}, t('camp.title'))),
      h('div', { class: 'panel is-open' },
        h('div', { class: 'taps' }, cards),
        trip.end
          ? button({ id: 'camp-result', label: t('camp.seeResult'), kind: 'soft', iconEnd: 'arrow', onClick: () => ctx.go('result') })
          : button({ id: 'camp-finish', label: t('camp.finish'), kind: 'soft', iconEnd: 'arrow', onClick: () => finishTrip(ctx) }),
        // Extra features (for example night counting) can add something here.
        renderWidgets(ctx.features?.campWidgets ?? [], { ...ctx, trip })),
    ];
  },
};

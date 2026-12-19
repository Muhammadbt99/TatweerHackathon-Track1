// The Camp tab: a starry night with two big things to tap. Kids use this,
// so the pictures and the numbers say everything. Every tap is saved.

import { play as playSound } from '../ui/sound.js';
import { t, plural, formatNumber } from '../strings.js';
import { tapCounter, localDate, goalProgress } from '../trip.js';
import { DEMO_TODAY } from '../store.js';
import { h, fill } from '../ui/dom.js';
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

// The goal line and bar under the counters. It compares only with the
// family's own last trip, and it never says "done": the goal is a limit to
// stay under until the trip ends, so even the calm state keeps encouraging.
// With no last trip number there is nothing here (the last trip is asked
// when the trip starts).
export function goalBox(ctx, trip) {
  const box = h('div', { class: 'goal-box', id: 'camp-goal' });

  function show() {
    const progress = goalProgress(trip);
    if (!progress) {
      box.setAttribute('class', 'goal-box');
      box.hidden = true;
      box.replaceChildren();
      return;
    }
    box.hidden = false;
    const { goal, bottles, state } = progress;
    const max = Math.max(1, goal); // a goal of 0 still needs a bar to draw
    const share = Math.min(1, bottles / max);
    const words = t(`goal.${state}`);
    const line = goal === 0 ? t('goal.lineNone') : plural('goal.line', goal);
    const count = t('goal.count', { n: formatNumber(bottles, 0), max: formatNumber(goal, 0) });
    box.setAttribute('class', `goal-box is-${state}`);
    fill(box,
      h('p', { class: 'goal-line', id: 'camp-goal-line' }, line),
      h('div', {
        class: 'goal-track', id: 'camp-goal-bar', role: 'progressbar', 'aria-label': t('goal.barLabel'),
        'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': Math.min(bottles, max), 'aria-valuetext': `${count}. ${words}`,
      }, h('span', { class: 'goal-fill', style: { 'inline-size': `${Math.round(share * 100)}%` } })),
      h('p', { class: 'goal-note', id: 'camp-goal-note' },
        h('b', {}, count), ' ', h('span', {}, words)));
  }
  show();
  box.update = show;
  return box;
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

    // A finished trip's counts are locked. The example trip is finished (so
    // the Result tab has numbers) but its Camp tab still shows counting.
    const locked = Boolean(trip.end) && !ctx.isDemo;
    const goal = goalBox(ctx, trip);
    // Features can listen to the taps (ctx.onCampTap in a camp widget), for
    // example to ask why a small bottle was opened.
    const listeners = [];
    const onCampTap = (fn) => listeners.push(fn);
    const cards = COUNTERS.map((c) => {
      const label = t(c.labelKey);
      const number = h('output', { class: 'tap-number', id: `t-${c.id}`, 'aria-live': 'polite' });
      const art = h('span', { class: 'tap-art' }, c.art());
      const undo = h('button', { type: 'button', class: 'tap-undo', id: `t-${c.id}-undo`, 'data-sound': 'own', 'aria-label': t('camp.undoLabel', { label }), on: { click: () => tap(-1) } }, icon('undo'));

      function show() {
        const total = trip.counters?.[c.key] ?? 0;
        number.textContent = formatNumber(total, 0);
        undo.disabled = total === 0 || locked;
      }
      function tap(delta) {
        // A finished trip's counts are its result: they change only through
        // "Change these numbers" on the Result tab.
        if (locked) return;
        tapCounter(trip, c.key, delta, today());
        ctx.save(); // saved straight away, on every tap
        show();
        if (c.key === 'bottlesOpened') {
          goal.update();
          ctx.scene.setCampBottles({ people: trip.plan?.people ?? 3, bottles: trip.counters.bottlesOpened });
        }
        for (const tell of listeners) tell({ key: c.key, delta, total: trip.counters[c.key] });
        if (delta < 0) playSound('undo');
        if (delta > 0) {
          play(art, 'is-tapped');
          play(number, 'is-bumped');
          playSound(c.key === 'jugFills' ? 'pour' : 'pop');
          // A tiny buzz on phones that can, so you feel the tap.
          try { navigator.vibrate?.(12); } catch { /* not allowed here: fine */ }
        }
      }
      show();
      return h('div', { class: ['tap', `tap-${c.id}`] },
        h('button', { type: 'button', class: 'tap-button', id: `t-${c.id}-add`, 'data-sound': 'own', disabled: locked, 'aria-label': t('camp.add', { label }), on: { click: () => tap(1) } },
          h('span', { class: 'tap-plus', 'aria-hidden': 'true' }, icon('plus')),
          art,
          number,
          h('span', { class: 'tap-name', 'aria-hidden': 'true' }, label)),
        undo);
    });

    return [
      h('div', { class: 'sky' }, h('h1', {}, t(locked ? 'camp.endedTitle' : 'camp.title'))),
      h('div', { class: 'panel is-open' },
        // Warnings for right now (for example strong wind) come first.
        renderWidgets(ctx.features?.campAlerts ?? [], { ...ctx, trip }),
        h('div', { class: ['taps', locked && 'is-ended'] }, cards),
        locked && h('p', { class: 'camp-ended', id: 'camp-ended' }, t('camp.endedNote')),
        renderWidgets(ctx.features?.tapWidgets ?? [], { ...ctx, trip, onCampTap }),
        goal,
        // Extra features (photos, the drive-home check, packing...) in the
        // order a trip happens, then the one main button at the end.
        renderWidgets(ctx.features?.campWidgets ?? [], { ...ctx, trip, onCampTap }),
        trip.end
          ? button({ id: 'camp-result', label: t('camp.seeResult'), iconEnd: 'arrow', onClick: () => ctx.go('result') })
          : button({ id: 'camp-finish', label: t('camp.finish'), iconEnd: 'arrow', onClick: () => finishTrip(ctx) })),
    ];
  },
};

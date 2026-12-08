// EXAMPLE FEATURE: a template to copy. It is NOT in the registry, so the
// real app never shows it. It uses every way a feature can plug in, so you
// can see the shape of each one.
//
// To try it in your browser: add it to src/features/registry.js for a
// moment, open the app, and look under the plan, on the trip and results
// screens, in the menu, and on the Sources screen. Then take it out again.
//
// What every function gets: one object `ctx` with
//   ctx.state           the saved data (ctx.state.trip, ...)
//   ctx.isDemo          true in ?demo=1 (never save real data then)
//   ctx.go('plan')      move to another screen
//   ctx.featureStorage('example')  this feature's own saved box: .get() / .set(x)
// plus the extra things listed next to each slot below.

import { h } from '../../ui/dom.js';
import { card } from '../../ui/components.js';
import { t, formatNumber } from '../../strings.js';
import en from './strings.en.js';

export default {
  // Must match the folder name. All words start with "example.".
  id: 'example',

  // This feature's words. Add `ar: ar` when there is an Arabic file.
  strings: { en },

  // This feature's own CSS. new URL(..., import.meta.url) finds the file
  // next to this one, from any folder (also on GitHub Pages).
  styles: [new URL('./example.css', import.meta.url).href],

  // Under the water plan. Extra in ctx: plan, result (from planWater) and
  // setPlan({ weather: 'hot' }) to change the plan boxes.
  // render runs again every time the plan changes, so keep it quick.
  planWidgets: [{
    id: 'example-plan',
    render: (ctx) => card({
      className: 'example-box',
      title: t('example.planTitle'),
      level: 'h3',
      children: [h('p', {}, t('example.planText', { jugs: formatNumber(ctx.result.jugs, 0) }))],
    }),
  }],

  // On the "On the trip" screen. Extra in ctx: trip. Runs again after every
  // counter tap.
  tripWidgets: [{
    id: 'example-trip',
    render: (ctx) => h('p', { class: 'example-box' },
      t('example.tripText', { n: formatNumber(ctx.trip.counters?.jugFills ?? 0, 0) })),
  }],

  // On the Results screen. Extra in ctx: trip, results (from tripResults).
  resultsWidgets: [{
    id: 'example-results',
    render: (ctx) => (ctx.results.bottlesAvoided === null
      ? null // return null to show nothing
      : h('p', { class: 'example-box' }, t('example.resultsText', { n: formatNumber(ctx.results.bottlesAvoided, 0) }))),
  }],

  // A whole new screen at #example, with an entry in the menu (nav: true).
  // needsTrip: true would send people to the plan first if there is no trip.
  screens: [{
    id: 'example',
    titleKey: 'example.title',
    nav: true,
    iconName: 'info',
    render: (ctx) => [
      h('h1', { tabindex: '-1' }, t('example.title')),
      h('p', {}, t('example.screenText', { n: formatNumber(ctx.featureStorage('example').get(0), 0) })),
    ],
  }],

  // Runs once when a family presses "See my results" on the After screen.
  // Extra in ctx: trip, results. In demo mode the storage only lasts this visit.
  onTripFinished: (ctx) => {
    const box = ctx.featureStorage('example');
    box.set(box.get(0) + 1);
  },

  // Extra rows on the Sources screen: every number needs a source.
  // The value is shown through valueKey's {v}.
  sources: [{
    value: 1,
    labelKey: 'example.sourceLabel',
    valueKey: 'example.sourceValue',
    noteKey: 'example.sourceNote',
    source: 'Name of the page or document',
    url: 'https://example.org/',
    where: 'The table or paragraph',
    checked: '2026-12-08',
    basis: 'team choice',
  }],
};

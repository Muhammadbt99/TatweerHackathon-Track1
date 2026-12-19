// The Result tab: sunrise. The bottles of the family's old habit lie on the
// sand and the ones they avoided fade away. One giant number, two facts,
// and what the rubbish was made of. The maths is in src/trip.js.

import { t, plural, formatNumber } from '../strings.js';
import { tripResults, toShareText, toCsvRow } from '../trip.js';
import { tripLitter, litterParts } from '../litter.js';
import { bottleCounts } from '../scene/camp.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button, fold } from '../ui/components.js';
import { rubbishBar } from '../ui/rubbish-bar.js';
import { renderWidgets } from '../ui/features.js';
import { copyText, sendText } from '../ui/send.js';
import { askLastTrip } from './before-sheet.js';
import { finishTrip } from './finish-sheet.js';
import { facts } from './plan.js';
import { otherName } from '../litter-name.js';

// The bottles the family's old habit would have used on this trip.
// null when we can't know.
export function oldHabitBottles(r) {
  return Number.isInteger(r.bottlesAvoided) && Number.isInteger(r.bottlesCounted) ? r.bottlesAvoided + r.bottlesCounted : null;
}

// The giant number and its words. { number, words, look } or null.
export function headline(r) {
  if (r.changePct !== null) {
    const more = r.changePct > 0;
    return { number: `${formatNumber(Math.abs(r.changePct), 0)}%`, words: t(more ? 'result.more' : 'result.fewer'), look: more ? 'is-plastic' : 'is-water' };
  }
  if (r.bottlesCounted !== null) {
    return { number: formatNumber(r.bottlesCounted, 0), words: plural('result.bottles', r.bottlesCounted), look: 'is-plastic' };
  }
  return null;
}

// Fewer (or more) small bottles than last trip's habit, and money. Only what we really know.
export function resultFacts(r) {
  const list = [];
  if (r.bottlesAvoided !== null) {
    const extra = r.bottlesAvoided < 0;
    list.push({ iconName: 'bottle', className: extra ? 'is-plastic' : 'is-water', number: formatNumber(Math.abs(r.bottlesAvoided), 0), words: t(extra ? 'result.extra' : 'result.avoided') });
  }
  if (r.aedSavedEstimate > 0) {
    list.push({ iconName: 'coin', className: 'is-water', number: t('common.aed', { n: formatNumber(r.aedSavedEstimate, 0) }), words: t('result.saved') });
  }
  return list;
}

// The raw numbers behind the %: last trip's bottles and this trip's, each
// with its group size. null unless both are known.
export function compareSides(r) {
  if (r.beforeBottles === null || r.bottlesCounted === null || r.nowPeople === null || r.nowDays === null) return null;
  return {
    before: { bottles: r.beforeBottles, people: r.beforePeople, days: r.beforeDays },
    now: { bottles: r.bottlesCounted, people: r.nowPeople, days: r.nowDays },
    sameSize: r.beforePeople === r.nowPeople && r.beforeDays === r.nowDays,
  };
}

function compareBox(r) {
  const sides = compareSides(r);
  if (!sides) return null;
  const side = (label, s, className) => h('div', { class: ['compare-side', className] },
    h('span', { class: 'compare-label' }, label),
    h('span', { class: 'compare-count' }, h('strong', {}, formatNumber(s.bottles, 0)), ' ', plural('result.bottleUnit', s.bottles)),
    h('span', { class: 'compare-size' }, [plural('result.people', s.people), plural('result.days', s.days)].join(t('common.comma'))));
  return h('section', { class: 'compare', 'aria-label': t('result.compareTitle') },
    h('h2', {}, t('result.compareTitle')),
    h('div', { class: 'compare-row' },
      side(t('result.lastTrip'), sides.before, 'is-before'),
      icon('arrow'),
      side(t('result.thisTrip'), sides.now, 'is-now')),
    !sides.sameSize && h('p', { class: 'hint' }, t('result.compareFair')));
}

// "4 people (planned 5), 2 days"
// The trip's own numbers, for the Numbers and sources page.
export function tripNumbers(trip) {
  const r = tripResults(trip);
  const { scale } = bottleCounts({ expected: oldHabitBottles(r), now: r.bottlesCounted });
  return [
    r.beforePerPersonDay !== null && r.nowPerPersonDay !== null && h('p', {}, t('result.rates', { before: formatNumber(r.beforePerPersonDay, 2), now: formatNumber(r.nowPerPersonDay, 2) })),
    h('p', {}, tripSizeText(r, trip.plan)),
    h('p', {}, t(r.countSource === 'rubbish' ? 'result.countRubbish' : r.countSource === 'counter' ? 'result.countCounter' : 'result.countMissing'),
      scale > 1 && ` ${t('result.scale', { n: scale })}`),
  ];
}

export function tripSizeText(r, plan) {
  const part = (key, n, planned) => {
    const words = plural(key, n);
    return Number.isInteger(planned) && planned !== n ? `${words} ${t('result.planned', { n: formatNumber(planned, 0) })}` : words;
  };
  return [
    Number.isInteger(r.nowPeople) && part('result.people', r.nowPeople, plan?.people),
    Number.isInteger(r.nowDays) && part('result.days', r.nowDays, plan?.days),
  ].filter(Boolean).join(t('common.comma'));
}

// Before there is a result: a line and one button.
function waiting(title, label, onClick) {
  return [
    h('div', { class: 'sky' }, h('h1', {}, title)),
    h('div', { class: 'panel is-open' }, button({ id: 'result-first', label, iconEnd: 'arrow', onClick })),
  ];
}

export default {
  id: 'result',
  time: 'sunrise',
  titleKey: 'result.title',

  scene(ctx) {
    const r = ctx.state.trip?.end ? tripResults(ctx.state.trip) : null;
    ctx.scene.setResult({ expected: r ? oldHabitBottles(r) : null, now: r ? r.bottlesCounted : null });
  },

  render(ctx) {
    const trip = ctx.state.trip;
    if (!trip) return waiting(t('result.emptyNoTrip'), t('camp.emptyButton'), () => ctx.go('plan'));
    if (!trip.end) return waiting(t('result.emptyTitle'), t('camp.finish'), () => finishTrip(ctx));

    const r = tripResults(trip);
    const big = headline(r);
    const noBaseline = r.beforePerPersonDay === null;
    const { scale } = bottleCounts({ expected: oldHabitBottles(r), now: r.bottlesCounted });

    async function addLastTrip() {
      const baseline = await askLastTrip(null, t('before.save'));
      if (!baseline) return;
      trip.baseline = baseline;
      ctx.save();
      ctx.refresh();
    }

    return [
      h('div', { class: 'sky' },
        h('h1', { class: big && 'answer' }, big
          ? [h('strong', { class: ['giant', big.look, big.number.length > 5 && 'is-long'] }, big.number), ' ', h('span', { class: 'answer-words' }, big.words)]
          : t('result.title'))),
      h('div', { class: 'panel stack' },
        h('p', { class: ['goal', r.claimHeld && 'is-held'] }, icon(r.claimHeld ? 'check' : 'chart'), h('span', {}, r.sentence)),
        compareBox(r),
        facts(resultFacts(r)),
        litterParts(tripLitter(trip.end)).length > 0 && h('section', { class: 'made-of' }, h('h2', {}, t('result.madeOf')), rubbishBar(tripLitter(trip.end), otherName(trip.end))),
        h('div', { class: 'stack actions' },
          noBaseline && button({ id: 'r-add-before', label: t('result.addBefore'), kind: 'soft', iconName: 'calendar', onClick: addLastTrip }),
          // Features first (plastic, badges and photos, your guess, history,
          // the share picture), then the one main button: send the result.
          renderWidgets(ctx.features.resultsWidgets, { ...ctx, isDemo: ctx.isDemo, toast: ctx.toast, trip, results: r }),
          button({ id: 'r-send', label: t('result.send'), iconName: 'share', onClick: () => sendText(ctx, toShareText(trip, r)) }),
          button({ id: 'r-new', label: t('result.newTrip'), kind: 'quiet', onClick: () => ctx.go('plan') })),
        fold({
          id: 'result-more',
          label: t('result.details'),
          children: [
            button({ id: 'r-change', label: t('result.change'), kind: 'soft', iconName: 'count', onClick: () => finishTrip(ctx) }),
            button({ id: 'r-row', label: t('result.copyRow'), kind: 'soft', iconName: 'copy', onClick: () => copyText(ctx, toCsvRow(trip, r), t('result.rowCopied')) }),
            fold({ id: 'result-preview', label: t('result.preview'), children: h('p', { class: 'preview', dir: 'auto' }, toShareText(trip, r)) }),
          ],
        }),
        // The rates and how they were counted are on the Numbers page.
        h('a', { id: 'result-numbers', class: 'link numbers-link', href: '#sources' }, icon('chart'), h('span', {}, t('numbers.link')))),
    ];
  },
};

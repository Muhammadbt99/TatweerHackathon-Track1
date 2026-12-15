// TRIP HISTORY (#history, "Your trips" in the menu). Answers "is it lasting
// change, or a novelty?" by showing the family every trip they have made
// with Refill Camp: small water bottles per person per day, trip by trip.
//
// Files in this folder:
//   history.js  which trips, in which order, and the words of each (tested)
//
// Every number is tripResults() from src/trip.js, the Result tab's maths.
// This screen only READS ctx.state (and each trip's badges and photo, from
// ../leave/record.js): it never changes or saves anything.
// It is not open before consent, because it shows the family's own trips.

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { button } from '../../ui/components.js';
import { t, plural, formatNumber } from '../../strings.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import {
  historyRows, finishedRows, historyStage, chartBars,
  dayText, bottlesText, sizeText, perPersonDayText, changeText, goalText,
} from './history.js';
import { loadRecord, tripBadges } from '../leave/record.js';
import { badgeList } from '../leave/badges.js';

// --- the picture: one bar per trip ----------------------------------------------------

function chart(rows) {
  const bars = chartBars(rows);
  if (bars.length === 0) return null;
  return h('section', { class: 'history-chart', 'aria-labelledby': 'history-chart-title' },
    h('h2', { id: 'history-chart-title' }, t('history.chartTitle')),
    h('ul', {}, bars.map((bar) => h('li', { class: ['history-bar', bar.kind === 'before' && 'is-before'] },
      h('span', { class: 'history-bar-label' }, bar.kind === 'before'
        ? t('history.before')
        : [t('history.trip', { n: formatNumber(bar.number, 0) }), h('span', { class: 'history-bar-day' }, dayText(bar))]),
      h('span', { class: 'history-bar-track' },
        bar.width !== null && h('span', { class: 'history-bar-fill', style: { '--w': `${Math.max(bar.width, 2)}%` } })),
      h('strong', { class: 'history-bar-value' }, bar.value === null ? t('history.notRecorded') : formatNumber(bar.value, 2))))),
    h('p', { class: 'hint' }, t('history.chartHint')));
}

// --- the list: newest trip first ------------------------------------------------------

function line(label, value) {
  return [h('dt', {}, label), h('dd', {}, value)];
}

function tripItem(row, keys) {
  const r = row.results;
  const record = row.code ? loadRecord(keys, row.code) : null;
  // The goal already has its own line here, so its badge is left out.
  const badges = row.kind === 'finished' ? tripBadges(r, record).filter((id) => id !== 'goal') : [];
  const status = row.kind === 'current' ? t('history.inProgress') : row.kind === 'unfinished' ? t('history.unfinished') : null;
  return h('li', { class: ['history-trip', `is-${row.kind}`] },
    h('h3', {},
      h('span', {}, t('history.trip', { n: formatNumber(row.number, 0) })),
      h('span', { class: 'history-trip-day' }, dayText(row)),
      status && h('span', { class: 'history-status' }, icon(row.kind === 'current' ? 'tent' : 'dots'), h('span', {}, status))),
    r && h('dl', {},
      line(t('history.size'), sizeText(r)),
      line(t('result.compareTitle'), bottlesText(r)),
      line(t('history.perPersonDay'), perPersonDayText(r)),
      line(t('history.change'), changeText(r))),
    r && h('p', { class: ['goal', r.claimHeld && 'is-held'] }, icon(r.claimHeld ? 'check' : 'chart'), h('span', {}, goalText(r))),
    badges.length > 0 && badgeList(badges),
    record?.photo && h('img', { class: 'history-photo', src: record.photo, alt: t('leave.photo.alt'), loading: 'lazy' }));
}

// --- the screen ------------------------------------------------------------------------

const historyScreen = {
  id: 'history',
  time: 'morning',
  titleKey: 'history.title',

  render(ctx) {
    const rows = historyRows(ctx.state);
    const stage = historyStage(rows);
    const finished = finishedRows(rows).length;

    const answer = stage === 'many'
      ? h('p', { class: 'answer' },
        h('strong', { class: 'giant' }, formatNumber(finished, 0)),
        h('span', { class: 'answer-words' }, plural('history.finished', finished)))
      : h('p', { class: 'lede' }, t({ empty: 'history.empty', 'none-finished': 'history.noneFinished', one: 'history.one' }[stage]));

    return [
      h('div', { class: 'sky' }, h('h1', {}, t('history.title')), answer),
      h('div', { class: 'panel' }, h('div', { class: 'stack' },
        ctx.isDemo && h('p', { class: 'safety' }, icon('warn'), h('span', {}, t('history.example'))),
        stage === 'empty' && button({ id: 'history-plan', label: t('history.plan'), iconEnd: 'arrow', onClick: () => ctx.go('plan') }),
        chart(rows),
        rows.length > 0 && [
          h('h2', { class: 'history-heading' }, t('history.listTitle')),
          h('ul', { class: 'history-list' }, [...rows].reverse().map((row) => tripItem(row, ctx.keys))),
          finished > 0 && h('p', { class: 'hint' }, t('history.compareHint')),
        ],
        h('p', { class: 'hint history-privacy' }, icon('lock'), h('span', {}, t('history.privacy'))))),
    ];
  },
};

// On the Result tab, once there are two or more finished trips.
const tripsWidget = {
  id: 'history-trips',
  render(ctx) {
    const finished = finishedRows(historyRows(ctx.state)).length;
    if (finished < 2) return null;
    return h('div', { class: 'history-widget stack' },
      h('p', {}, icon('calendar'), h('span', {}, plural('history.widget', finished))),
      button({ id: 'history-open', label: t('history.seeAll'), kind: 'soft', iconName: 'chart', onClick: () => ctx.go('history') }));
  },
};

export default {
  id: 'history',
  strings: { en, ar },
  styles: [new URL('./history.css', import.meta.url).href],
  screens: [historyScreen],
  menuItems: [{ screen: 'history', iconName: 'chart', labelKey: 'history.menu' }],
  resultsWidgets: [tripsWidget],
};

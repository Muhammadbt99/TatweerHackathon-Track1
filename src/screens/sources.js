// Screen 7: Sources and about (#sources).
// Every number with its source, link and date; then "About" and "Delete".
// Features can add rows here (their `sources` list).

import { t, formatNumber, formatMoney, formatDate } from '../strings.js';
import { CONSTANTS, APP_VERSION } from '../constants.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button } from '../ui/components.js';

function constantValueText(key, c) {
  if (key === 'reserve' || key === 'claimTarget') return formatNumber(c.value * 100, 0);
  if (key.startsWith('price')) return formatMoney(c.value);
  return formatNumber(c.value, 2);
}

function labelledLine(label, value) {
  return h('p', { class: 'source-line' }, h('span', { class: 'source-key' }, `${label}: `), value);
}

// Document names and the places in them stay in the documents' own
// language (English), so anyone can find them. <bdi lang="en" dir="ltr">
// keeps their quotes and brackets in order on the Arabic page.
const original = (text) => h('bdi', { lang: 'en', dir: 'ltr' }, text);

// One card. `row` has the same fields as a figure in constants.js.
function sourceCard({ label, value, note, row }) {
  const sourceNode = row.url
    ? original(h('a', { href: row.url, target: '_blank', rel: 'noopener noreferrer' }, row.source))
    : original(row.source);
  return h('li', { class: 'card source' },
    h('h2', { class: 'source-title' }, label),
    h('p', { class: 'source-value' }, value),
    note && h('p', {}, note),
    labelledLine(t('sources.from'), sourceNode),
    labelledLine(t('sources.where'), original(row.where)),
    labelledLine(t('sources.checked'), formatDate(row.checked)),
    h('p', { class: ['source-basis', row.basis === 'team choice' && 'is-choice'] }, t(`sources.basis.${row.basis}`)));
}

export default {
  id: 'sources',
  titleKey: 'nav.sources',
  public: true, // judges can read the sources without ticking the boxes

  render(ctx) {
    const cards = Object.entries(CONSTANTS).map(([key, c]) => sourceCard({
      label: t(`const.${key}.label`),
      value: t(`const.${key}.value`, { v: constantValueText(key, c) }),
      note: t(`const.${key}.note`),
      row: c,
    }));
    // Rows added by features.
    for (const row of ctx.features.sources) {
      cards.push(sourceCard({
        label: t(row.labelKey),
        value: t(row.valueKey, { v: typeof row.value === 'number' ? formatNumber(row.value, 2) : '' }),
        note: row.noteKey ? t(row.noteKey) : null,
        row,
      }));
    }

    const status = h('p', { id: 'delete-status', class: 'status', role: 'status' });
    const remove = button({
      id: 'delete-all', label: t('delete.button'), kind: 'danger', iconName: 'trash', disabled: ctx.isDemo,
      onClick: () => {
        if (ctx.isDemo) return;
        if (!window.confirm(t('delete.confirm'))) return;
        // The trip data, then every other Refill Camp key (language, features).
        if (!ctx.store.clearAll() || !ctx.keys.clearAll()) {
          ctx.showAlert('common.saveFailed');
          return;
        }
        ctx.go('welcome', t('delete.done'));
      },
    });

    return [
      h('header', { class: 'screen-head' },
        h('h1', {}, t('sources.title')),
        h('p', { class: 'lede' }, t('sources.intro'))),
      h('ul', { id: 'sources-list', class: 'sources' }, cards),
      h('div', { class: 'about-grid' },
        h('div', { class: 'card' },
          h('h2', { class: 'card-title' }, icon('info'), h('span', {}, t('about.title'))),
          h('p', {}, t('about.text')),
          h('p', { id: 'about-version' }, t('about.version', { v: APP_VERSION })),
          h('p', { id: 'about-past' }, t('about.pastTrips', { n: ctx.state.pastTrips.length }))),
        h('div', { class: 'card danger-card' },
          h('h2', { class: 'card-title' }, icon('trash'), h('span', {}, t('delete.title'))),
          h('p', {}, t('delete.text')),
          remove,
          ctx.isDemo && h('p', { id: 'delete-demo-note', class: 'note note-info' }, t('demo.disabled')),
          status)),
    ];
  },
};

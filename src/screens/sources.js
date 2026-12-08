// Screen 7: Sources and about (#sources).
// Every number as a reference card: what it is, its value, why we use it,
// then a link to the source, where in it to look, and the date we checked.
// Cards are grouped (water, sizes, prices, our claim). Features can add
// rows here (their `sources` list). Then "About" and "Delete".

import { t, formatNumber, formatMoney, formatDate } from '../strings.js';
import { CONSTANTS, APP_VERSION } from '../constants.js';
import { h } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { button } from '../ui/components.js';

// Which figures go in which group, and the icon on each card.
export const SOURCE_GROUPS = [
  { id: 'water', keys: ['drinkingNormal', 'drinkingHot', 'cooking', 'washing', 'reserve'] },
  { id: 'sizes', keys: ['jugLitres', 'smallBottleLitres'] },
  { id: 'prices', keys: ['priceSmallBottle', 'priceJugRefill', 'priceEmptyJug'] },
  { id: 'claim', keys: ['claimTarget'] },
];

const ICONS = {
  drinkingNormal: 'drop', drinkingHot: 'hot', cooking: 'pot', washing: 'wash', reserve: 'drop',
  jugLitres: 'jug', smallBottleLitres: 'bottle',
  priceSmallBottle: 'bottle', priceJugRefill: 'jug', priceEmptyJug: 'jug',
  claimTarget: 'chart',
};

// The groups with their figure keys. A figure added to constants.js later
// but not to a group above still shows, in "More numbers".
export function groupedConstantKeys(keys = Object.keys(CONSTANTS)) {
  const placed = new Set(SOURCE_GROUPS.flatMap((g) => g.keys));
  const groups = SOURCE_GROUPS.map((g) => ({ id: g.id, keys: g.keys.filter((k) => keys.includes(k)) }));
  const rest = keys.filter((k) => !placed.has(k));
  if (rest.length > 0) groups.push({ id: 'other', keys: rest });
  return groups.filter((g) => g.keys.length > 0);
}

function constantValueText(key, c) {
  if (key === 'reserve' || key === 'claimTarget') return formatNumber(c.value * 100, 0);
  if (key.startsWith('price')) return formatMoney(c.value);
  return formatNumber(c.value, 2);
}

// "cdn.who.int" from a link, shown under the source's name.
function siteName(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// Document names and the places in them stay in the documents' own
// language (English), so anyone can find them. <bdi lang="en" dir="ltr">
// keeps their quotes and brackets in order on the Arabic page.
const original = (text) => h('bdi', { lang: 'en', dir: 'ltr' }, text);

// One card. `row` has the same fields as a figure in constants.js.
function sourceCard({ label, value, note, row, iconName }) {
  const site = row.url ? siteName(row.url) : '';
  const source = row.url
    ? h('a', { class: 'source-link', href: row.url, target: '_blank', rel: 'noopener noreferrer' },
      icon('book'),
      h('span', { class: 'source-link-text' },
        h('span', { class: 'source-name' }, original(row.source)),
        site && h('span', { class: 'source-site' }, site)),
      icon('arrow', { className: 'source-go' }))
    : h('p', { class: 'source-link is-plain' }, icon('book'), h('span', { class: 'source-name' }, original(row.source)));
  const isChoice = row.basis === 'team choice';
  return h('li', { class: ['card', 'source', isChoice && 'is-choice'] },
    h('div', { class: 'source-head' },
      h('span', { class: 'source-icon' }, icon(iconName)),
      h('h3', { class: 'source-title' }, label)),
    h('p', { class: 'source-value' }, value),
    note && h('p', { class: 'source-note' }, note),
    // The reference: the link, where to look in it, and the date checked.
    h('div', { class: 'source-ref' },
      h('p', { class: 'visually-hidden' }, t('sources.from')),
      source,
      row.where && h('p', { class: 'source-line' }, h('span', { class: 'source-key' }, `${t('sources.where')}: `), original(row.where)),
      h('p', { class: 'source-line source-checked' }, icon('calendar'),
        h('span', {}, h('span', { class: 'source-key' }, `${t('sources.checked')}: `), formatDate(row.checked)))),
    // Copied from the source, or our own choice: an icon and words.
    h('p', { class: 'source-basis' }, icon(isChoice ? 'people' : 'check'), h('span', {}, t(`sources.basis.${row.basis}`))));
}

function groupSection(id, cards) {
  return h('section', { class: 'source-group', 'aria-labelledby': `sources-${id}` },
    h('h2', { class: 'section-title', id: `sources-${id}` }, t(`sources.group.${id}`)),
    h('ul', { class: 'sources' }, cards));
}

export default {
  id: 'sources',
  titleKey: 'nav.sources',
  public: true, // judges can read the sources without ticking the boxes

  render(ctx) {
    const groups = groupedConstantKeys().map((g) => groupSection(g.id, g.keys.map((key) => {
      const c = CONSTANTS[key];
      return sourceCard({
        label: t(`const.${key}.label`),
        value: t(`const.${key}.value`, { v: constantValueText(key, c) }),
        note: t(`const.${key}.note`),
        row: c,
        iconName: ICONS[key] ?? 'info',
      });
    })));
    // Rows added by features, in their own group.
    const featureCards = ctx.features.sources.map((row) => sourceCard({
      label: t(row.labelKey),
      value: t(row.valueKey, { v: typeof row.value === 'number' ? formatNumber(row.value, 2) : '' }),
      note: row.noteKey ? t(row.noteKey) : null,
      row,
      iconName: 'info',
    }));
    if (featureCards.length > 0) groups.push(groupSection('features', featureCards));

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
      h('div', { id: 'sources-list', class: 'source-groups' }, groups),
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

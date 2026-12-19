// Numbers and sources (#sources): the one page with every number. At the
// top, the family's own sums (how the plan was worked out, and the trip's
// rates); then every number in the app, with a link to where it comes from,
// where to look in it, and the date we checked. The other screens only link
// here, so they stay short.

import { t, formatNumber, formatMoney, formatDate } from '../strings.js';
import { CONSTANTS } from '../constants.js';
import { planWater } from '../plan.js';
import { h } from '../ui/dom.js';
import { button } from '../ui/components.js';
import { renderWidgets } from '../ui/features.js';
import { working } from './plan.js';
import { tripNumbers } from './result.js';

export const SOURCE_GROUPS = [
  { id: 'water', keys: ['drinkingNormal', 'drinkingHot', 'cooking', 'washing', 'guestWater', 'reserve'] },
  { id: 'sizes', keys: ['jugLitres', 'smallBottleLitres'] },
  { id: 'prices', keys: ['priceSmallBottle', 'priceJugRefill', 'priceEmptyJug'] },
  { id: 'claim', keys: ['claimTarget'] },
];

// The groups with their figure keys. A figure added to constants.js later
// but not to a group above still shows, in "More numbers".
export function groupedConstantKeys(keys = Object.keys(CONSTANTS)) {
  const placed = new Set(SOURCE_GROUPS.flatMap((g) => g.keys));
  const groups = SOURCE_GROUPS.map((g) => ({ id: g.id, keys: g.keys.filter((k) => keys.includes(k)) }));
  const rest = keys.filter((k) => !placed.has(k));
  if (rest.length > 0) groups.push({ id: 'other', keys: rest });
  return groups.filter((g) => g.keys.length > 0);
}

function valueText(key, c) {
  let n = formatNumber(c.value, 2);
  if (key === 'reserve' || key === 'claimTarget') n = formatNumber(c.value * 100, 0);
  else if (key.startsWith('price')) n = formatMoney(c.value);
  return t(`const.${key}.value`, { v: n });
}

// Document names stay in the documents' own language (English), so anyone
// can find them. <bdi> keeps their quotes and brackets in order in Arabic.
const original = (text) => h('bdi', { lang: 'en', dir: 'ltr' }, text);

// One source. `row` has the same fields as a figure in constants.js.
function sourceItem({ label, value, note, row }) {
  return h('li', { class: 'source' },
    h('h3', {}, label),
    h('p', { class: 'source-value' }, value),
    note && h('p', {}, note),
    row.url && h('a', { class: 'link', href: row.url, target: '_blank', rel: 'noopener noreferrer' }, original(row.source)),
    h('p', { class: 'hint' },
      row.where && [original(row.where), h('br')],
      `${t(`sources.basis.${row.basis}`)} · ${t('sources.checked', { date: formatDate(row.checked) })}`));
}

const constantItem = (key) => sourceItem({
  label: t(`const.${key}.label`), value: valueText(key, CONSTANTS[key]), note: t(`const.${key}.note`), row: CONSTANTS[key],
});

// A row added by an extra feature (its `sources` list).
const featureItem = (row) => sourceItem({
  label: t(row.labelKey),
  value: t(row.valueKey, { v: typeof row.value === 'number' ? formatNumber(row.value, 2) : '' }),
  note: row.noteKey ? t(row.noteKey) : null,
  row,
});

// The family's own sums: the plan (theirs, or the example), and the
// finished trip's numbers.
function yourNumbers(ctx) {
  const trip = ctx.state?.trip;
  const plan = { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0, ...trip?.plan };
  return [
    h('section', { id: 'numbers-plan', class: 'source-group numbers-mine' },
      h('h2', {}, t(trip ? 'numbers.yourPlan' : 'numbers.examplePlan')),
      working(plan, planWater(plan))),
    trip?.end && h('section', { id: 'numbers-trip', class: 'source-group numbers-mine' },
      h('h2', {}, t('numbers.yourTrip')),
      tripNumbers(trip)),
  ];
}

export default {
  id: 'sources',
  time: 'morning',
  titleKey: 'nav.sources',

  scene(ctx) {
    const plan = ctx.state.trip?.plan ?? { people: 4, days: 2, weather: 'normal' };
    ctx.scene.setPlan(plan, planWater(plan));
  },

  render(ctx) {
    const featureRows = ctx.features?.sources ?? [];
    // Back to where they came from (usually the Plan or Result tab); the Plan
    // tab if they opened this page straight from a link.
    const back = (id) => button({ id, label: t('common.back'), kind: 'soft', iconName: 'back', onClick: () => (ctx.back ? ctx.back('plan') : ctx.go('plan')) });
    return [
      h('div', { class: 'sky' }, h('h1', {}, t('nav.sources')), h('p', { class: 'lede' }, t('sources.lede'))),
      h('div', { class: 'panel' },
        h('div', { class: 'sources-back' }, back('sources-back')),
        yourNumbers(ctx),
        groupedConstantKeys().map((g) => h('section', { class: 'source-group' },
          h('h2', {}, t(`sources.group.${g.id}`)),
          h('ul', {}, g.keys.map(constantItem)))),
        featureRows.length > 0 && h('section', { class: 'source-group' },
          h('h2', {}, t('sources.group.features')),
          h('ul', {}, featureRows.map(featureItem))),
        // Credits that a source's licence asks for (the weather's).
        renderWidgets(ctx.features?.sourcesNotes ?? [], ctx),
        h('p', { class: 'hint' }, t('about.text')),
        h('div', { class: 'sources-back' }, back('sources-back-end'))),
    ];
  },
};

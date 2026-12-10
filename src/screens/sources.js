// Sources (#sources): every number in the app, with a link to where it
// comes from, where to look in it, and the date we checked.

import { t, formatNumber, formatMoney, formatDate } from '../strings.js';
import { CONSTANTS } from '../constants.js';
import { planWater } from '../plan.js';
import { h } from '../ui/dom.js';

export const SOURCE_GROUPS = [
  { id: 'water', keys: ['drinkingNormal', 'drinkingHot', 'cooking', 'washing', 'reserve'] },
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

function sourceItem(key) {
  const c = CONSTANTS[key];
  return h('li', { class: 'source' },
    h('h3', {}, t(`const.${key}.label`)),
    h('p', { class: 'source-value' }, valueText(key, c)),
    h('p', {}, t(`const.${key}.note`)),
    c.url && h('a', { class: 'link', href: c.url, target: '_blank', rel: 'noopener noreferrer' }, original(c.source)),
    h('p', { class: 'hint' },
      c.where && [original(c.where), h('br')],
      `${t(`sources.basis.${c.basis}`)} · ${t('sources.checked', { date: formatDate(c.checked) })}`));
}

export default {
  id: 'sources',
  time: 'morning',
  titleKey: 'nav.sources',

  scene(ctx) {
    const plan = ctx.state.trip?.plan ?? { people: 4, days: 2, weather: 'normal' };
    ctx.scene.setPlan(plan, planWater(plan));
  },

  render() {
    return [
      h('div', { class: 'sky' }, h('h1', {}, t('nav.sources')), h('p', { class: 'lede' }, t('sources.lede'))),
      h('div', { class: 'panel' },
        groupedConstantKeys().map((g) => h('section', { class: 'source-group' },
          h('h2', {}, t(`sources.group.${g.id}`)),
          h('ul', {}, g.keys.map(sourceItem)))),
        h('p', { class: 'hint' }, t('about.text'))),
    ];
  },
};

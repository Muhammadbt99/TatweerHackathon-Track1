// What some rubbish was made of: one strip of colours, then a line for each
// kind with its picture, name, number and share. The pictures and names are
// there so colour is never the only sign.

import { t, formatNumber } from '../strings.js';
import { litterParts } from '../litter.js';
import { h } from './dom.js';
import { litterArt, LITTER_COLOURS } from './litter-art.js';

export function rubbishBar(counts) {
  const parts = litterParts(counts);
  if (parts.length === 0) return null;
  return h('div', {},
    h('div', { class: 'bar', 'aria-hidden': 'true' }, parts.map((p) => h('span', { style: { 'flex-grow': String(p.count), 'background-color': LITTER_COLOURS[p.kind] } }))),
    h('ul', { class: 'key' }, parts.map((p) => h('li', {},
      h('span', { class: 'key-dot', 'aria-hidden': 'true', style: { 'background-color': LITTER_COLOURS[p.kind] } }),
      litterArt(p.kind),
      h('span', {}, t(`litter.${p.kind}`)), ' ', h('b', {}, formatNumber(p.count, 0)), ' ', h('span', { class: 'key-pct' }, `${formatNumber(p.pct, 0)}%`)))));
}

// The rubbish counter: six picture tiles. Tap a tile to add one. A tile
// shows no number until it is tapped, so "nobody counted this" (null) can
// never be mistaken for "we counted zero".

import { t } from '../strings.js';
import { LITTER_KINDS } from '../litter.js';
import { LIMITS } from '../constants.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { litterArt } from './litter-art.js';
import { readWholeNumberText } from './forms.js';
import { repeatWhileHeld } from './components.js';

export function createTally({ values = {}, onChange = () => {} } = {}) {
  const counts = Object.fromEntries(LITTER_KINDS.map((kind) => [kind, values[kind] ?? null]));

  const tiles = LITTER_KINDS.map((kind) => {
    const label = t(`litter.${kind}`);
    // The number is a box, so a big count can be typed with a keyboard. (On
    // a touch screen the whole tile is for tapping; hold it to count fast.)
    const box = h('input', { class: 'tile-count', id: `tally-${kind}`, type: 'text', inputmode: 'numeric', maxlength: 4, autocomplete: 'off', 'aria-label': t('tally.count', { label }) });
    const minus = h('button', { type: 'button', class: 'tile-minus', 'aria-label': t('tally.less', { label }), on: { click: () => change(Math.max(0, (counts[kind] ?? 0) - 1)) } }, icon('minus'));
    const add = h('button', {
      type: 'button', class: 'tile-add', id: `tally-add-${kind}`, 'aria-label': t('tally.more', { label }),
    });
    repeatWhileHeld(add, () => {
      change(Math.min(LIMITS.bottles.max, (counts[kind] ?? 0) + 1));
      art.classList.remove('is-hit');
      art.getBoundingClientRect(); // lets the little hop start again
      art.classList.add('is-hit');
    });
    const art = h('span', { class: 'tile-art' }, litterArt(kind));
    const tile = h('div', { class: ['tile', `tile-${kind}`] }, add, art, box, h('span', { class: 'tile-name' }, label), minus);

    function draw() {
      box.value = counts[kind] === null ? '' : String(counts[kind]);
      tile.classList.toggle('is-empty', counts[kind] === null);
      minus.hidden = counts[kind] === null;
    }
    function change(n) {
      counts[kind] = n;
      draw();
      onChange({ ...counts });
    }
    box.addEventListener('input', () => {
      const read = readWholeNumberText(box.value, LIMITS.bottles, { optional: true, emptyValue: null });
      if (read.error) return; // keep the last good number; it comes back on blur
      counts[kind] = read.value;
      tile.classList.toggle('is-empty', counts[kind] === null);
      onChange({ ...counts });
    });
    box.addEventListener('blur', draw);
    draw();
    return tile;
  });

  return { root: h('div', { class: 'tally' }, tiles), values: () => ({ ...counts }) };
}

// The two pictures on the Camp buttons. Tapping adds the class "is-tapped"
// to them, and the CSS makes the jug pour or the bottle pop open.

import { svg } from '../ui/dom.js';
import { jug, jugDefs, bottle, INK } from '../ui/art.js';

const picture = (className, ...parts) => svg('svg', { class: className, viewBox: '0 0 140 140', focusable: 'false', 'aria-hidden': 'true' }, parts);

// A jug that tips and pours into a glass.
export function jugPour() {
  const drop = (cx, cy, r) => svg('path', { class: 'splash', fill: '#e8f6fe', d: `M${cx} ${cy - r * 1.7}c${-r * 0.9} ${r * 1.1} ${-r} ${r * 1.5} ${-r} ${r * 1.8}a${r} ${r} 0 0 0 ${r * 2} 0c0-${r * 0.3}-${r * 0.1}-${r * 0.7}-${r}-${r * 1.8}z` });
  return picture('art-jug',
    svg('defs', {}, jugDefs('tapjug')),
    svg('g', { class: 'tips' },
      svg('g', { transform: 'translate(66 8) rotate(14) scale(.6)' }, jug('tapjug', { level: 0.9 }).group)),
    // The stream of water and the glass it fills.
    svg('path', { class: 'stream', d: 'M41 44Q32 60 32 116', fill: 'none', stroke: '#d7f0ff', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    svg('path', { d: 'M16 92h34l-4 40H20z', fill: '#dff2fc', 'fill-opacity': 0.35 }),
    svg('path', { d: 'M18 106h30l-2.5 24.5h-25z', fill: INK.waterLight }),
    svg('path', { d: 'M16 92h34l-4 40H20z', fill: 'none', stroke: '#f4fbfe', 'stroke-width': 3.2, 'stroke-linejoin': 'round' }),
    drop(12, 84, 4), drop(56, 86, 3.4), drop(34, 78, 3));
}

// A small bottle with a cap that flies off.
export function bottlePop() {
  return picture('art-bottle',
    svg('g', { transform: 'translate(45 14) rotate(9 25 60) scale(2.4)' },
      bottle({ cap: false }),
      svg('g', { class: 'cap' }, svg('rect', { x: 6.3, y: 0, width: 7.4, height: 5.6, rx: 1.4, fill: INK.plasticInk }))),
    svg('g', { class: 'burst', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' },
      svg('path', { d: 'M62 12L54 2M100 20l11-7M110 40h12M50 34l-13-3' })));
}

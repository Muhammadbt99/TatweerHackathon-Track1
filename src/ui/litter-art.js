// Little pictures of the six kinds of rubbish, so a child who can't read
// yet can count too. Each one is drawn in a 64 x 64 box.

import { svg } from './dom.js';
import { bottle } from './art.js';

const p = (d, fill, more = {}) => svg('path', { d, fill, ...more });
const line = (d, stroke, width = 2.5, opacity = 1) => p(d, 'none', { stroke, 'stroke-width': width, 'stroke-opacity': opacity, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

const DRAWINGS = {
  waterBottles: () => [svg('g', { transform: 'translate(21 4) rotate(8 11 28) scale(1.1)' }, bottle())],

  juiceSoda: () => [
    // A juice box with a straw, and a can.
    line('M20 18l4-12h7', '#8a5a2b', 2.6),
    p('M8 20l5-5h20l4 5v38H8z', '#f0894a'),
    p('M8 20l5-5h20l4 5z', '#f7b27f'),
    svg('circle', { cx: 22, cy: 38, r: 8, fill: '#fff6e7' }), svg('circle', { cx: 22, cy: 38, r: 4.5, fill: '#c4501d' }),
    p('M40 28q10-4 20 0v28q-10 4-20 0z', '#c93a2b'),
    svg('ellipse', { cx: 50, cy: 28, rx: 10, ry: 3.2, fill: '#e8e2d8', stroke: '#9c9183', 'stroke-width': 1.4 }),
    line('M44 36v16', '#fff', 3, 0.55),
  ],

  bags: () => [
    p('M12 24C10 8 22 4 24 20h16C42 4 54 8 52 24l5 32q-25 8-50 0z', '#cfe6f3', { stroke: '#6f99b4', 'stroke-width': 2 }),
    line('M22 30q-3 14-1 26M42 30q3 14 1 26M32 34v22', '#6f99b4', 2, 0.6),
    svg('circle', { cx: 32, cy: 42, r: 7, fill: '#0a81cb' }),
  ],

  foodPacks: () => [
    p('M12 8l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4v48l-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4 4-4-4-4 4z', '#e0a92e'),
    p('M12 20h40v10H12z', '#8f3611'),
    svg('ellipse', { cx: 32, cy: 41, rx: 12, ry: 8, fill: '#fff6e7' }),
    p('M24 42q8-10 16 0-8 6-16 0z', '#c4501d'),
    line('M17 14v36', '#fff', 3, 0.4),
  ],

  charcoalWood: () => [
    svg('g', { transform: 'rotate(-14 32 40)' },
      svg('rect', { x: 6, y: 36, width: 50, height: 13, rx: 6.5, fill: '#7a4a22' }),
      svg('circle', { cx: 12, cy: 42.5, r: 6.5, fill: '#d8a76c' }), svg('circle', { cx: 12, cy: 42.5, r: 3, fill: 'none', stroke: '#8a5a2b', 'stroke-width': 1.5 })),
    svg('g', { transform: 'rotate(18 32 46)' },
      svg('rect', { x: 8, y: 42, width: 50, height: 13, rx: 6.5, fill: '#5e3618' }),
      svg('circle', { cx: 52, cy: 48.5, r: 6.5, fill: '#c99459' }), svg('circle', { cx: 52, cy: 48.5, r: 3, fill: 'none', stroke: '#8a5a2b', 'stroke-width': 1.5 })),
    p('M18 30l7-9 10 1 5 9-8 6-11-1z', '#2a2320'),
    p('M36 26l6-7 9 3 1 8-8 4z', '#3d3430'),
    line('M24 28l5-2M42 25l4 1', '#f0894a', 2.4),
  ],

  other: () => [
    // A paper cup and a fork.
    p('M14 22h26l-4 36H18z', '#fffaf0', { stroke: '#8a5a2b', 'stroke-width': 2 }),
    p('M15.5 34h23l-1.5 12h-20z', '#c4501d'),
    svg('rect', { x: 11, y: 16, width: 32, height: 7, rx: 3, fill: '#8a5a2b' }),
    line('M52 24v34M47 8v12q0 4 5 4t5-4V8M52 8v14', '#7ba3b8', 3),
  ],
};

export function litterArt(kind) {
  return svg('svg', { class: 'litter-art', viewBox: '0 0 64 64', 'aria-hidden': 'true', focusable: 'false' }, DRAWINGS[kind]());
}

// The colours of the rubbish bar. (The pictures sit next to them in the
// key, so colour is never the only sign.)
export const LITTER_COLOURS = {
  waterBottles: '#ea1870', juiceSoda: '#f0894a', bags: '#0a81cb',
  foodPacks: '#e0a92e', charcoalWood: '#4a3a33', other: '#8f3611',
};

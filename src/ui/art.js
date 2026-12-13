// The two things this app is about, drawn with SVG shapes (no picture files):
// the big 18.9 L water jug and the small plastic bottle.
//
// Colours are written into the shapes themselves (not in the CSS), so the
// same drawing can also be printed onto the share picture.
//
// Drawings that use gradients need a `prefix` for their ids, so two drawings
// on one page can never mix up each other's parts.

import { svg, r1 } from './dom.js';

// The palette of the objects. The sand and sky colours are in src/scene/land.js.
export const INK = {
  water: '#0a81cb',
  waterDeep: '#05588e',
  waterLight: '#93d5f8',
  plastic: '#ea1870',
  plasticInk: '#a80b4e',
  bottle: '#f4fbfe',
  bottleLine: '#7ba3b8',
};

export const gradient = (id, stops, vertical = true) => svg('linearGradient', {
  id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0,
}, stops.map(([offset, colour, opacity = 1]) => svg('stop', { offset, 'stop-color': colour, 'stop-opacity': opacity })));

export const glow = (id, stops) => svg('radialGradient', { id },
  stops.map(([offset, colour, opacity = 1]) => svg('stop', { offset, 'stop-color': colour, 'stop-opacity': opacity })));

// --- the big 18.9 L jug -------------------------------------------------------
// Drawn in a 100 x 200 box: cap on top, a neck, round shoulders, a tall body.
export const JUG = {
  width: 100,
  height: 200,
  body: 'M40 16h20v10c0 8 34 12 34 30v130c0 8-6 14-14 14H20c-8 0-14-6-14-14V56c0-18 34-22 34-30z',
  fullY: 34, // the water's surface when the jug is full
};

// Shared parts (gradients and the inside-of-the-jug shape) for one drawing.
export function jugDefs(prefix) {
  return [
    gradient(`${prefix}-water`, [[0, INK.waterDeep], [0.5, INK.water], [1, INK.waterLight]], false),
    gradient(`${prefix}-shade`, [[0, '#021c30', 0.34], [0.3, '#021c30', 0], [0.78, '#fff', 0], [1, '#fff', 0.45]], false),
    svg('clipPath', { id: `${prefix}-inside` }, svg('path', { d: JUG.body })),
  ];
}

// One see-through jug. Returns { group, setLevel }: setLevel(0.5) makes it
// half full, and the CSS makes the water slide to its new height.
export function jug(prefix, { x = 0, y = 0, scale = 1, level = 1 } = {}) {
  const water = svg('g', { class: 'jug-water' },
    svg('rect', { x: -5, y: JUG.fullY, width: 110, height: 220, fill: `url(#${prefix}-water)` }),
    svg('ellipse', { cx: 50, cy: JUG.fullY, rx: 46, ry: 5, fill: INK.waterLight }));
  const line = (d, stroke, width, opacity) => svg('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-opacity': opacity, 'stroke-linecap': 'round' });
  const group = svg('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${r1(scale * 1000) / 1000})` },
    svg('path', { d: JUG.body, fill: '#eaf6fd', 'fill-opacity': 0.82 }),
    // The clip sits on a group that never moves, so the water stays inside.
    svg('g', { 'clip-path': `url(#${prefix}-inside)` }, water),
    svg('path', { d: JUG.body, fill: `url(#${prefix}-shade)` }),
    // Curved ribs make it look round.
    line('M7 84q43 10 86 0M7 124q43 10 86 0M7 164q43 10 86 0', INK.waterDeep, 3, 0.3),
    line('M8 88q42 10 84 0M8 128q42 10 84 0M8 168q42 10 84 0', '#fff', 2, 0.32),
    line('M81 64v108', '#fff', 6, 0.7),
    line('M22 62c4-6 10-9 17-12', '#fff', 5, 0.45),
    line(JUG.body, INK.waterDeep, 3.5, 1),
    svg('rect', { x: 35, y: 1, width: 30, height: 17, rx: 4, fill: INK.waterDeep }),
    svg('rect', { x: 31, y: 13, width: 38, height: 7, rx: 3, fill: '#04466f' }),
    line('M41 5v7', '#fff', 3, 0.5),
    // Filling (scene.css): a bottle above the jug tips over, the stream runs
    // from its mouth into the jug, and bubbles rise. The bottle turns round
    // its mouth (at 50, -62), so the stream always starts at the mouth.
    svg('g', { class: 'jug-filler', 'aria-hidden': 'true' },
      svg('path', { class: 'jug-stream', d: 'M50 -60V60', fill: 'none', stroke: '#bfe6fb', 'stroke-width': 9, 'stroke-linecap': 'round' }),
      svg('g', { transform: 'translate(50 -62)' },
        svg('g', { class: 'jug-pourer' },
          // Drawn with its mouth at (0, 0) and its body below it.
          svg('path', { d: 'M-5 0h10v9c0 3 8 4 8 10v40c0 3-2 5-5 5h-16c-3 0-5-2-5-5V19c0-6 8-7 8-10z', fill: '#a9dbf7', stroke: INK.waterDeep, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
          svg('rect', { x: -6, y: 4, width: 12, height: 5, rx: 1.5, fill: INK.waterDeep }),
          svg('path', { d: 'M-6 30h12', stroke: '#fff', 'stroke-width': 3, 'stroke-opacity': 0.6, 'stroke-linecap': 'round' }))),
      svg('g', { class: 'jug-bubbles', fill: '#ffffff', 'fill-opacity': 0.75 },
        svg('circle', { cx: 34, cy: 190, r: 4 }), svg('circle', { cx: 58, cy: 200, r: 3 }), svg('circle', { cx: 70, cy: 185, r: 2.5 }))));
  let shown = null;
  let fillTimer;
  function setLevel(share) {
    const full = Math.min(1, Math.max(0, share));
    // Water going up (not the first drawing at full): show it filling.
    if (shown !== null && full > shown + 0.001) {
      group.classList.remove('is-filling');
      group.getBoundingClientRect?.(); // restart the animation
      group.classList.add('is-filling');
      clearTimeout(fillTimer);
      fillTimer = setTimeout(() => group.classList.remove('is-filling'), 1800);
    }
    shown = full;
    water.style.transform = `translateY(${r1((1 - full) * (JUG.height - JUG.fullY))}px)`;
  }
  setLevel(level);
  return { group, setLevel };
}

// --- the small plastic bottle ----------------------------------------------
// Drawn in a 20 x 50 box. Pink is the "plastic" colour of the app.
export const BOTTLE = {
  width: 20,
  height: 50,
  body: 'M7 5h6v4c0 3 4 4 4 8v29c0 2-2 4-4 4H7c-2 0-4-2-4-4V17c0-4 4-5 4-8z',
};

export function bottle({ cap = true } = {}) {
  return svg('g', {},
    svg('path', { d: BOTTLE.body, fill: INK.bottle, stroke: INK.bottleLine, 'stroke-width': 1.3 }),
    svg('path', { d: 'M10.5 5H13v4c0 3 4 4 4 8v29c0 2-2 4-4 4h-2.5z', fill: '#c8e3f1', 'fill-opacity': 0.75 }),
    svg('rect', { x: 3.4, y: 24, width: 13.2, height: 10, fill: INK.plastic }),
    svg('path', { d: 'M3.4 28.5h13.2', stroke: '#ffb3d1', 'stroke-width': 1.6 }),
    cap && svg('rect', { x: 6.3, y: 0, width: 7.4, height: 5.6, rx: 1.4, fill: INK.plasticInk }),
    svg('path', { d: 'M6.2 17.5V23M6.2 36v8', stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'round' }));
}

// The empty outline left behind by a bottle that was NOT thrown away.
export function bottleOutline() {
  return svg('path', { d: BOTTLE.body, fill: '#fff', 'fill-opacity': 0.16, stroke: '#fff8ea', 'stroke-width': 1.5, 'stroke-dasharray': '3.4 3' });
}

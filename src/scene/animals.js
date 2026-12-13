// The desert's own animals, moving in the background of the scene: a camel
// and her calf walking along the far dunes, an Arabian oryx grazing, and a
// falcon gliding. They are what the app protects ("What we protect" page),
// so they share the camp with the family.
//
// Drawn in the land's 2000 x 1400 box. Phones show only the middle (about
// x 680 to 1320), so everything that matters passes through there.
// They move only with CSS (scene.css: .walks, .strides, .grazes, .glides,
// .flaps), are paused when their picture is not showing, and stop when the
// phone asks for reduced motion.

import { svg } from '../ui/dom.js';

const p = (d, fill, extra = {}) => svg('path', { d, fill, ...extra });

// A camel facing right, standing on (0, 0). Legs swing at the hip.
function camel({ x, y, scale, delay = 0, colour = '#9a5a2c', shade = '#7a4220' }) {
  const leg = (lx, back) => svg('g', { class: ['strides', back && 'is-back'] },
    p(`M${lx - 2.6} -30h5.2l-.8 30h-3.6z`, back ? shade : colour));
  // --d: every camel starts its steps at its own moment.
  return svg('g', { transform: `translate(${x} ${y}) scale(${scale})`, style: { '--d': `${delay}s` } },
    svg('ellipse', { cx: 0, cy: 1, rx: 34, ry: 3.5, fill: '#5c2108', 'fill-opacity': 0.22 }),
    leg(-20, true), leg(16, true),
    p('M-31 -36c-1-9 6-17 17-17 4-11 17-12 22-1 8 0 13 5 15 10l9-17c2-4 6-6 10-4l5 2-1 4-5-.5-9 22c-3 6-7 8-12 8h-41c-6 0-10-3-10-7z', colour),
    p('M-31 -38q-6 6-4 15', 'none', { stroke: colour, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    leg(-12, false), leg(22, false),
    svg('circle', { cx: 46, cy: -66, r: 1.3, fill: '#2a1508' }));
}

// An Arabian oryx: white, dark legs, long straight horns. The head goes
// down to a small desert shrub in front of it and comes up again, so it
// grazes on the shrub, not the sand. (Its mouth reaches about (42, -23)
// with the head down: scene.css .grazes turns it 60 degrees.)
function oryx({ x, y, scale }) {
  return svg('g', { transform: `translate(${x} ${y}) scale(${scale})` },
    svg('ellipse', { cx: 6, cy: 1, rx: 34, ry: 3, fill: '#5c2108', 'fill-opacity': 0.22 }),
    p('M34 0c-2-8-1-15 3-22 1 7 3 12 3 22zM40 0c0-9 2-17 6-24 0 9-1 16-2 24zM44 0c2-6 5-11 10-14-2 6-4 10-6 14z', '#7d8b3b'),
    p('M36 0c1-6 3-10 6-13M44 0c1-5 3-9 7-11', 'none', { stroke: '#5f6d2a', 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
    p('M-17 -26h4l-.6 26h-2.8zM-9 -26h4l-.6 26h-2.8zM10 -26h4l-.6 26h-2.8zM17 -26h4l-.6 26h-2.8z', '#4a3326'),
    p('M-22 -28c0-7 4-12 11-12h24c6 0 9 4 9 10v4c0 3-2 5-5 5h-34c-3 0-5-3-5-7z', '#f4ece0'),
    p('M-22 -28q-4 4-3 10', 'none', { stroke: '#4a3326', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    svg('g', { class: 'grazes' },
      p('M18 -38l7-12c1-2 4-3 6-2l4 2-1 5c-1 2-3 3-5 2l-3-1-5 10z', '#f4ece0'),
      p('M30 -52l-9-24M33 -52l-7-25', 'none', { stroke: '#3b2a20', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
      p('M29 -49l5 3', 'none', { stroke: '#4a3326', 'stroke-width': 2.2, 'stroke-linecap': 'round' })));
}

// A falcon high in the sky, gliding in a slow loop and beating its wings
// now and then.
function falcon({ x, y, scale }) {
  return svg('g', { transform: `translate(${x} ${y}) scale(${scale})` },
    svg('g', { class: 'glides' },
      svg('g', { class: 'flaps' },
        p('M0 0c-8-2-18-8-26-6 7 2 14 6 20 10zM0 0c8-2 18-8 26-6-7 2-14 6-20 10z', '#5b3a24')),
      p('M-3 -1c0-3 2-4 3-4s3 1 3 4l-1 7h-4z', '#6e4a30')));
}

// The animals far away, for one picture (time: 'morning' or 'sunrise'):
// drawn inside the land, behind the palms, trees, tent and family.
export function animals(time) {
  const dim = time === 'sunrise' ? { colour: '#8a4c26', shade: '#6c3a1c' } : {};
  return svg('g', { class: 'animals', 'aria-hidden': 'true' },
    falcon({ x: 1080, y: 250, scale: 1.4 }),
    // The camels walk the crests of the far dunes (scene.css .walks). With
    // reduced motion they stand still on the dune top just past the tent.
    svg('g', { class: 'walks', transform: 'translate(1180 321)', style: { '--lag': '-2.2s' } },
      camel({ x: 0, y: 0, scale: 0.6, ...dim })),
    svg('g', { class: 'walks', transform: 'translate(1140 351)', style: { '--lag': '0s' } },
      camel({ x: 0, y: 0, scale: 0.38, delay: -0.4, ...dim })));
}

// The oryx is nearer: it stands on the sand in front of the palms (their
// feet are at y 460 to 470, its feet at 486), but behind the family (518).
// Drawn after the land and before the tent and the family.
export function nearAnimals() {
  return svg('g', { class: 'animals', 'aria-hidden': 'true' }, oryx({ x: 1265, y: 486, scale: 0.85 }));
}

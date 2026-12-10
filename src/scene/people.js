// The family: simple paper-cut figures with no faces. Each one is drawn
// with its feet at (0, 0), so it can be put anywhere on the sand.

import { svg } from '../ui/dom.js';

const SKIN = ['#b9794e', '#c98d62', '#a5683f'];
const HAIR = '#2e1a12';

const p = (d, fill, more = {}) => svg('path', { d, fill, ...more });
const head = (y, r, skin) => svg('circle', { cx: 0, cy: y, r, fill: skin });
const arm = (d, colour, width = 7) => svg('path', { d, fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' });
// The side away from the sun is a little darker.
const shade = (d) => p(d, '#2a1508', { 'fill-opacity': 0.14 });

// A man in a white kandura and ghutra. The raised arm (wave) is its own
// group, so it can wave from the shoulder now and then (scene.css).
function man({ robe = '#fffaf0', scarf = '#fffdf7', skin = SKIN[0], wave = false }) {
  return [
    wave
      ? svg('g', { class: 'waves' }, arm('M10-64Q22-70 25-86', robe), svg('circle', { cx: 25.5, cy: -90, r: 3.4, fill: skin }))
      : [arm('M11-64Q19-50 16-36', robe), svg('circle', { cx: 16, cy: -33, r: 3.4, fill: skin })],
    arm('M-11-64Q-19-50-16-36', robe),
    svg('circle', { cx: -16, cy: -33, r: 3.4, fill: skin }),
    p('M-15-1C-16-30-15-52-12-66Q-9-74 0-74Q9-74 12-66C15-52 16-30 15-1Q0 3-15-1Z', robe),
    shade('M-15-1C-16-30-15-52-12-66Q-9-74-3-74C-7-50-6-20-3 1Q-10 1-15-1Z'),
    head(-82, 9, skin),
    p('M-11-82Q-11-96 0-96Q11-96 11-82L14-64Q9-60 7.5-69Q8.5-80 5-87Q0-90-5-87Q-8.5-80-7.5-69Q-9-60-14-64Z', scarf),
    svg('path', { d: 'M-10-88Q0-93 10-88', fill: 'none', stroke: '#2a1508', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
  ];
}

// A woman in an abaya and shayla.
function woman({ robe = '#3a2330', scarf = '#4b2d3d', trim = '#f0894a', skin = SKIN[1] }) {
  return [
    arm('M11-60Q20-46 17-33', robe, 8), arm('M-11-60Q-20-46-17-33', robe, 8),
    svg('circle', { cx: 17, cy: -30, r: 3.2, fill: skin }), svg('circle', { cx: -17, cy: -30, r: 3.2, fill: skin }),
    p('M-17-1C-18-26-15-50-12-62Q-9-70 0-71Q9-70 12-62C15-50 18-26 17-1Q0 3-17-1Z', robe),
    svg('path', { d: 'M0-56V1', stroke: trim, 'stroke-width': 1.8, 'stroke-opacity': 0.9 }),
    svg('path', { d: 'M-16.5-5Q0-1 16.5-5', fill: 'none', stroke: trim, 'stroke-width': 1.8, 'stroke-opacity': 0.9 }),
    p('M-12-58Q-14-78-9-87Q0-97 9-87Q14-78 12-58Q0-50-12-58Z', scarf),
    svg('ellipse', { cx: 0.5, cy: -79, rx: 5.8, ry: 7.2, fill: skin }),
  ];
}

function boy({ shirt = '#0a81cb', shorts = '#05588e', skin = SKIN[0] }) {
  return [
    svg('path', { d: 'M-5-22V-3M5-22V-3', stroke: skin, 'stroke-width': 5.5, 'stroke-linecap': 'round' }),
    svg('path', { d: 'M-7-1h5M4-1h5', stroke: '#fff6e8', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    arm('M9-40Q18-46 20-57', skin, 5), arm('M-9-40Q-16-32-14-24', skin, 5),
    p('M-9-28H9L9.500-14H1L0-19L-1-14H-9.500Z', shorts),
    p('M-10-25C-11-38-10-46-6-47H6C10-46 11-38 10-25Z', shirt),
    shade('M-10-25C-11-38-10-46-6-47H-2C-5-40-5-32-4-25Z'),
    head(-56, 8.5, skin),
    p('M-9-56Q-10-67 0-67Q10-67 9-56Q5-61-2-61Q-7-61-9-56Z', HAIR),
  ];
}

function girl({ dress = '#ea1870', skin = SKIN[1] }) {
  return [
    svg('path', { d: 'M-4-14V-2M4-14V-2', stroke: skin, 'stroke-width': 4.6, 'stroke-linecap': 'round' }),
    arm('M7-38Q14-30 12-21', skin, 4.6), arm('M-7-38Q-15-42-19-50', skin, 4.6),
    p('M-13-12C-11-26-8-36-6-43H6C8-36 11-26 13-12Q0-8-13-12Z', dress),
    shade('M-13-12C-11-26-8-36-6-43H-2C-5-32-6-20-6-10Q-10-11-13-12Z'),
    p('M7-60Q18-58 14-42Q10-48 6-52Z', HAIR),
    head(-51, 8, skin),
    p('M-9-49Q-10-61 0-61Q10-61 9-50Q5-56-1-56Q-6-55-9-49Z', HAIR),
  ];
}

// The order people arrive in. After eight, it starts again.
// child: children bob a little instead of swaying like the grown-ups.
const CAST = [
  { draw: () => man({ wave: true }) },
  { draw: () => woman({}) },
  { draw: () => girl({}), child: true },
  { draw: () => boy({}), child: true },
  { draw: () => woman({ robe: '#05568a', scarf: '#0b6ba6', trim: '#93d5f8', skin: SKIN[0] }) },
  { draw: () => man({ robe: '#f3e2c4', scarf: '#fff6e8', skin: SKIN[2] }) },
  { draw: () => boy({ shirt: '#f0894a', shorts: '#8f3611', skin: SKIN[1] }), child: true },
  { draw: () => girl({ dress: '#0a81cb', skin: SKIN[0] }), child: true },
];

// Where `count` people stand: up to ten in a row, then a row behind.
// Pure numbers, so the tests can check that everybody fits on a phone.
export function familySpots(count) {
  const spots = [];
  const perRow = 10;
  const rows = Math.ceil(count / perRow);
  for (let row = 0; row < rows; row += 1) {
    const here = Math.min(perRow, count - row * perRow);
    const gap = Math.min(52, 300 / Math.max(1, here - 1));
    const middle = count <= 4 ? 1096 : 1130;
    for (let i = 0; i < here; i += 1) {
      spots.push({
        x: middle + (i - (here - 1) / 2) * gap + (row % 2 ? gap / 2 : 0),
        y: 518 - row * 22 - (i % 2) * 5,
        scale: 1 - row * 0.1,
      });
    }
  }
  return spots;
}

// The classes that make the people move (scene.css). Each is on a group of
// its own: a CSS transform would replace a group's transform attribute, and
// one group can only run one animation.
//   arrives: a new person walks in (only while it also has .pops)
//   alive:   a slow sway, as if breathing; is-child: a little bob instead
//   waves:   the raised arm waves now and then
//   leans:   at night, leaning in to the fire; sips: lifting a cup
export const MOTION = ['arrives', 'alive', 'is-child', 'waves', 'leans', 'sips'];

// --n staggers the motion, so nobody moves in step with anybody else.
const stagger = (index) => ({ '--n': String(index % 9) });

// One standing person, with the long shadow of a low sun. They walk in
// together with their shadow; the shadow stays still while they sway.
export function person(index, { x, y, scale }) {
  const { draw, child } = CAST[index % CAST.length];
  return svg('g', { transform: `translate(${Math.round(x)} ${Math.round(y)}) scale(${scale})` },
    svg('g', { class: 'pops arrives' },
      svg('path', { d: 'M-12 0C-40 4-74 10-104 17C-84 18-34 12 12 2Z', fill: '#6b2a0c', 'fill-opacity': 0.3 }),
      svg('g', { class: ['alive', child && 'is-child'], style: stagger(index) }, draw())));
}

// People sitting round the fire at night. They face the fire and its light
// catches one side of them. side = 1: the fire is on their right.
const SEATED = ['#e9ddc9', '#33222d', '#c2537f', '#2e6f9e', '#24405a', '#d8c6a4'];
export function seated(index, { x, y, side, scale = 1 }) {
  const robe = SEATED[index % SEATED.length];
  const isChild = index === 2 || index === 3;
  const scarf = [1, 4].includes(index % 6) ? robe : index % 6 === 0 || index % 6 === 5 ? '#f3ead9' : HAIR;
  const size = scale * (isChild ? 0.78 : 1);
  const skin = SKIN[index % 3];
  const forearm = svg('path', { d: 'M4-34Q14-24 24-20', fill: 'none', stroke: robe, 'stroke-width': 7, 'stroke-linecap': 'round' });
  // The first one at the fire holds a small cup and lifts it now and then.
  // The arm turns at the shoulder (4, -34): the top-start corner of the group.
  const holdsCup = index === 0;
  return svg('g', { transform: `translate(${x} ${y}) scale(${size * side} ${size})` },
    svg('ellipse', { cx: -2, cy: 2, rx: 34, ry: 6, fill: '#05080f', 'fill-opacity': 0.4 }),
    svg('g', { class: 'leans', style: stagger(index) },
      p('M-22 2C-26-18-18-44-4-48C10-48 14-32 18-18C28-16 36-8 36 2Q8 6-22 2Z', robe),
      p('M-22 2C-26-18-18-44-4-48C-8-30-8-10-2 4Q-14 4-22 2Z', '#0b1220', { 'fill-opacity': 0.38 }),
      holdsCup ? svg('g', { class: 'sips' },
        forearm,
        p('M21-27H30L28.5-19H22.5Z', '#f3ead9'),
        svg('circle', { cx: 24, cy: -21, r: 3, fill: skin })) : forearm,
      head(-57, 9, skin),
      p('M-11-52Q-13-68 0-68Q8-68 9-60Q3-62-1-56Q-4-48-6-46Q-12-46-11-52Z', scarf),
      // Firelight on the side that faces the fire.
      svg('path', { d: 'M-1-48C9-47 13-32 18-18C28-16 36-8 36 1', fill: 'none', stroke: '#ffb45e', 'stroke-width': 2.6, 'stroke-opacity': 0.85, 'stroke-linecap': 'round' })));
}

// Seats around the fire, nearest first.
export const SEATS = [
  { x: 968, y: 566, side: 1 }, { x: 1206, y: 566, side: -1 },
  { x: 1034, y: 540, side: 1, scale: 0.9 }, { x: 1146, y: 538, side: -1, scale: 0.9 },
  { x: 908, y: 588, side: 1 }, { x: 1266, y: 588, side: -1 },
];

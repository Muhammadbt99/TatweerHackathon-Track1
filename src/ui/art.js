// The app's drawings: the Liwa dune scene, the big water jug and the small
// plastic bottle. Drawn with SVG shapes (no picture files), so they are
// sharp on every phone and switch to night colours in dark mode by
// themselves: every colour comes from the CSS colour names in base.css.
//
// Each drawing gets a `prefix` for its ids (gradients, clip shapes), so two
// drawings on one page can never mix up each other's parts.

import { svg, r1 } from './dom.js';

// --- the big 18.9 L jug -------------------------------------------------------
// Drawn in a 100 x 200 box: cap on top, a neck, round shoulders, a tall body.
export const JUG = {
  width: 100,
  height: 200,
  body: 'M40 16h20v10c0 8 34 12 34 30v130c0 8-6 14-14 14H20c-8 0-14-6-14-14V56c0-18 34-22 34-30z',
  // Water can rise from the bottom (y 200) up to the neck (y 30).
  fullY: 30,
  ribs: 'M8 92h84M8 132h84M8 172h84',
  ribsLight: 'M10 95h80M10 135h80M10 175h80',
  shine: 'M80 66v112',
  shineSmall: 'M84 62c-3-4-9-7-16-9',
};

// Gradients and the inside-of-the-jug clip shape, shared by all jugs in one drawing.
export function jugDefs(prefix) {
  return [
    // Plastic catches light on the right and darkens on the left.
    svg('linearGradient', { id: `${prefix}-jugfill`, x1: '0', x2: '1', y1: '0', y2: '0' },
      svg('stop', { offset: '0', class: 'stop-water-deep' }),
      svg('stop', { offset: '0.55', class: 'stop-water' }),
      svg('stop', { offset: '1', class: 'stop-water-light' })),
    svg('linearGradient', { id: `${prefix}-jugshade`, x1: '0', x2: '1', y1: '0', y2: '0' },
      svg('stop', { offset: '0', class: 'stop-shade-dark' }),
      svg('stop', { offset: '0.35', class: 'stop-shade-none' }),
      svg('stop', { offset: '0.8', class: 'stop-shade-none' }),
      svg('stop', { offset: '1', class: 'stop-shade-light' })),
    svg('clipPath', { id: `${prefix}-inside` }, svg('path', { d: JUG.body })),
    // Diagonal stripes: the spill reserve. Stripes (not only a colour) so
    // it is clear in sunlight and for colour-blind people.
    svg('pattern', { id: `${prefix}-reserve`, width: '9', height: '9', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      svg('rect', { class: 'reserve-bg', width: '9', height: '9' }),
      svg('rect', { class: 'reserve-stripe', width: '4', height: '9' })),
  ];
}

// A full jug, for the welcome scene (solid colour, no water level).
export function solidJug(prefix, { x, y, scale }) {
  return svg('g', { class: 'jug-solid', transform: `translate(${r1(x)} ${r1(y)}) scale(${scale})` },
    svg('path', { d: JUG.body, fill: `url(#${prefix}-jugfill)` }),
    svg('path', { class: 'jug-rib', d: JUG.ribs }),
    svg('path', { class: 'jug-rib-light', d: JUG.ribsLight }),
    svg('path', { class: 'jug-shine', d: JUG.shine }),
    jugCap());
}

function jugCap() {
  return svg('g', { class: 'jug-cap' },
    svg('rect', { x: '35', y: '2', width: '30', height: '16', rx: '3' }),
    svg('rect', { x: '32', y: '14', width: '36', height: '6', rx: '2' }),
    svg('path', { class: 'jug-cap-shine', d: 'M40 6v8' }));
}

// A see-through jug whose water level can move (for the plan picture).
// Returns the group and its two moving parts: `water` (water you plan to
// use) and `reserve` (the striped spill reserve). setJugLevel() moves them.
export function fillableJug(prefix, { x, y, scale }) {
  const water = svg('g', { class: 'jug-water' },
    svg('rect', { x: '-5', y: String(JUG.fullY), width: '110', height: '200', fill: `url(#${prefix}-jugfill)` }),
    svg('rect', { class: 'jug-surface', x: '-5', y: String(JUG.fullY), width: '110', height: '4' }));
  const reserve = svg('g', { class: 'jug-reserve' },
    svg('rect', { x: '-5', y: String(JUG.fullY), width: '110', height: '200', fill: `url(#${prefix}-reserve)` }));
  const group = svg('g', { class: 'jug-fillable', transform: `translate(${r1(x)} ${r1(y)}) scale(${scale})` },
    svg('path', { class: 'jug-empty', d: JUG.body }),
    // The clip keeps the water inside the jug. It sits on a group that never
    // moves, so the clip shape stays put while the water slides up and down.
    svg('g', { 'clip-path': `url(#${prefix}-inside)` }, reserve, water),
    svg('path', { class: 'jug-shade', d: JUG.body, fill: `url(#${prefix}-jugshade)` }),
    svg('path', { class: 'jug-rib', d: JUG.ribs }),
    svg('path', { class: 'jug-shine', d: JUG.shine }),
    svg('path', { class: 'jug-outline', d: JUG.body }),
    jugCap());
  return { group, water, reserve };
}

// Moves the water to a level. `used` and `spare` are shares of one jug
// (0 to 1): the water you plan to use, and the reserve on top of it.
export function setJugLevel(jug, used, reserve) {
  const span = JUG.height - JUG.fullY;
  // The water is a tall box that slides down; showing less water = sliding
  // it further down. CSS animates the slide (see plan.css).
  jug.water.style.transform = `translateY(${r1((1 - used) * span)}px)`;
  jug.reserve.style.transform = `translateY(${r1((1 - used - reserve) * span)}px)`;
}

// --- the small plastic bottle ----------------------------------------------
// Drawn in a 20 x 50 box. The pink label is the "plastic" colour of the app.
export const BOTTLE = { width: 20, height: 50 };

export function bottle({ className = '' } = {}) {
  return svg('g', { class: ['bottle', className] },
    svg('path', { class: 'bottle-body', d: 'M7 5h6v4c0 3 4 4 4 8v29c0 2-2 4-4 4H7c-2 0-4-2-4-4V17c0-4 4-5 4-8z' }),
    svg('rect', { class: 'bottle-label', x: '3.6', y: '25', width: '12.8', height: '8' }),
    svg('rect', { class: 'bottle-cap', x: '6.5', y: '0', width: '7', height: '5.5', rx: '1.2' }),
    svg('path', { class: 'bottle-shine', d: 'M6.4 18v24' }));
}

// --- the welcome scene: Liwa dunes at golden hour ---------------------------
// A wide 1200 x 340 drawing. The camp sits in the middle third, so phones
// (which show only the middle) still see the tent and the jugs.
const CAMEL = 'M40 70C38 55 50 48 60 44C68 28 78 20 88 22C100 24 108 40 116 50C124 54 130 58 134 64C140 70 146 72 150 64C154 52 156 42 160 36C163 31 170 29 176 31C182 33 186 36 186 40C186 43 182 44 178 43L172 43C168 52 166 64 162 76C158 86 150 92 140 92L136 92L138 134L132 134L128 96L120 94L118 134L112 134L110 92C96 94 80 94 66 92L64 134L58 134L56 92L50 90L48 134L42 134L42 86C38 82 38 76 40 70ZM42 66C34 70 32 80 34 92L37 92C36 82 38 74 44 70Z';

// Fixed "random" stars, so the picture is the same every time.
function stars() {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const dots = [];
  for (let i = 0; i < 46; i += 1) {
    dots.push(svg('circle', { class: 'star', cx: r1(rnd() * 1200), cy: r1(rnd() * 150), r: r1(0.7 + rnd() * 1.3) }));
  }
  return dots;
}

export function duneScene(prefix = 'scene') {
  const ripples = [
    'M612 276q22-6 44 0', 'M690 270q26-7 52 0', 'M770 266q20-5 40 0', 'M858 262q30-7 60 0',
    'M960 262q24-6 48 0', 'M1040 266q26-6 52 0', 'M560 286q18-4 36 0', 'M728 284q30-6 60 0', 'M880 280q22-5 44 0',
  ];
  return svg('svg', {
    class: 'dune-scene',
    viewBox: '0 0 1200 340',
    preserveAspectRatio: 'xMidYMax slice',
    'aria-hidden': 'true',
    focusable: 'false',
  },
  svg('defs', {},
    svg('linearGradient', { id: `${prefix}-sky`, x1: '0', x2: '0', y1: '0', y2: '1' },
      svg('stop', { offset: '0', class: 'stop-sky' }),
      svg('stop', { offset: '0.75', class: 'stop-sky-low' })),
    svg('radialGradient', { id: `${prefix}-glow` },
      svg('stop', { offset: '0', class: 'stop-glow' }),
      svg('stop', { offset: '1', class: 'stop-glow-none' })),
    jugDefs(prefix)),
  svg('rect', { width: '1200', height: '340', fill: `url(#${prefix}-sky)` }),
  stars(),
  // Low sun (a moon at night) with a soft glow, half behind the far dunes.
  svg('circle', { cx: '790', cy: '150', r: '120', fill: `url(#${prefix}-glow)` }),
  svg('circle', { class: 'sun', cx: '790', cy: '150', r: '27' }),
  // Far dunes, softened by distance.
  svg('path', { class: 'far1', d: 'M0 196C150 166 300 178 420 186S700 152 860 170 1100 186 1200 170V340H0Z' }),
  svg('use', { href: `#${prefix}-camel`, class: 'camel', width: '190', height: '136', transform: 'translate(905 146) scale(0.21)' }),
  svg('path', { class: 'far2', d: 'M0 232C120 204 260 198 380 214 470 226 560 216 640 202 760 182 900 198 1010 216 1080 228 1150 222 1200 214V340H0Z' }),
  svg('path', { class: 'far2-edge', d: 'M0 232C120 204 260 198 380 214 470 226 560 216 640 202 760 182 900 198 1010 216 1080 228 1150 222 1200 214' }),
  // The camp dune: lit face, shadowed slip face and a bright crest.
  svg('path', { class: 'dune', d: 'M0 262C140 246 300 236 450 240 560 243 640 250 720 246 860 238 1000 234 1200 250V340H0Z' }),
  svg('path', { class: 'dune-slip', d: 'M0 262C140 246 300 236 450 240 400 262 330 300 300 340H0Z' }),
  svg('path', { class: 'dune-crest', d: 'M450 240C560 243 640 250 720 246 860 238 1000 234 1200 250' }),
  ripples.map((d) => svg('path', { class: 'ripple', d })),
  // Tent: shadowed front, sunlit roof, dark doorway, ropes and its shadow.
  svg('ellipse', { class: 'ground-shadow', cx: '532', cy: '245', rx: '92', ry: '7' }),
  svg('path', { class: 'rope', d: 'M486 178 438 246M546 170 618 240' }),
  svg('path', { class: 'tent-roof', d: 'M486 178 546 170 604 238 532 245Z' }),
  svg('path', { class: 'tent-front', d: 'M486 178 440 245H532Z' }),
  svg('path', { class: 'tent-door', d: 'M486 205 467 245H505Z' }),
  svg('path', { class: 'tent-edge', d: 'M486 178 546 170' }),
  // Two big refill jugs next to the tent, each with its own shadow.
  svg('ellipse', { class: 'ground-shadow', cx: '660', cy: '249', rx: '42', ry: '5' }),
  solidJug(prefix, { x: 668, y: 180, scale: 0.34 }),
  solidJug(prefix, { x: 624, y: 164, scale: 0.42 }),
  // Front dune in shadow; it runs into the coloured band below the picture.
  svg('path', { class: 'dune-front', d: 'M0 306C160 292 330 300 470 312 620 324 760 306 900 296 1020 288 1120 292 1200 302V340H0Z' }),
  svg('path', { class: 'dune-front-crest', d: 'M470 312C620 324 760 306 900 296 1020 288 1120 292 1200 302' }),
  svg('defs', {}, svg('symbol', { id: `${prefix}-camel`, viewBox: '0 0 190 136' }, svg('path', { d: CAMEL }))));
}

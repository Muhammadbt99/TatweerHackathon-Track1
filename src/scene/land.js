// The desert: sky, sun or moon, Liwa dunes and trees.
//
// The land has the same shape at all three times of day; only the colours
// change. So there is ONE list of dunes and THREE colour sets, and moving
// from morning to night is a cross-fade between two drawings that line up.
//
// Everything is drawn in a 2000 x 1400 box. A phone shows only the middle
// (about x 680 to 1320), so the camp sits there; a computer shows it all.

import { svg, r1 } from '../ui/dom.js';
import { gradient, glow } from '../ui/art.js';

export const LAND = { width: 2000, height: 1400, middle: 1000 };

// The three times of day. Each colour pair is [top, bottom] of a gradient.
export const TIMES = {
  morning: {
    sky: [[0, '#fff3d9'], [0.45, '#ffe2ab'], [0.8, '#ffc98a'], [1, '#fbb06b']],
    sun: { x: 1215, y: 262, r: 44, colour: '#fffbe9', glow: '#fff0b8', reach: 420 },
    haze: ['#f8cd97', '#f4b97c'],
    far: ['#f3b273', '#e8995a'], farShade: ['#d9854a', '#e39556'],
    mid: ['#f0994f', '#dd7a38'], midShade: ['#b9571f', '#cf6c30'],
    ground: [[0, '#ec8f4b'], [0.16, '#e37f3b'], [0.4, '#d2662a'], [1, '#b8481a']],
    front: ['#dd7536', '#b8481a'], frontShade: ['#a03f15', '#8f3611'],
    crest: '#ffd9a0', ripple: '#8f3611', rippleOpacity: 0.2,
    trunk: '#7a4a22', leaf: '#86692c', leafDark: '#6a5222',
  },
  night: {
    sky: [[0, '#081523'], [0.42, '#11263c'], [0.75, '#2c3449'], [1, '#7a4a3c']],
    sun: null,
    haze: ['#453a46', '#352f40'],
    far: ['#3a3848', '#2b2d3d'], farShade: ['#20273a', '#272b3b'],
    mid: ['#403a45', '#2d2b38'], midShade: ['#191f30', '#23263a'],
    ground: [[0, '#4a3838'], [0.16, '#3d2f32'], [0.4, '#2b2530'], [1, '#151a26']],
    front: ['#38303a', '#1a1d2a'], frontShade: ['#171a28', '#10151f'],
    crest: '#b9cfe6', ripple: '#0b1220', rippleOpacity: 0.3,
    trunk: '#141826', leaf: '#171d2c', leafDark: '#10151f',
  },
  sunrise: {
    sky: [[0, '#c9e8f4'], [0.34, '#f3eedd'], [0.56, '#ffdcae'], [0.76, '#ffb17d'], [1, '#f98a68']],
    sun: { x: 985, y: 336, r: 84, colour: '#fff4cc', glow: '#ffe08f', reach: 430 },
    haze: ['#f7b68d', '#f2a37a'],
    far: ['#f2a077', '#e58a5f'], farShade: ['#d2714f', '#dd7f5a'],
    mid: ['#f08f5c', '#dc7444'], midShade: ['#b5523a', '#c8623f'],
    ground: [[0, '#f0a066'], [0.16, '#e88b52'], [0.4, '#d66f3a'], [1, '#b64c24']],
    front: ['#e07e49', '#b64c24'], frontShade: ['#a4432a', '#8f3a22'],
    crest: '#ffe3b8', ripple: '#8f3a22', rippleOpacity: 0.18,
    trunk: '#7d4428', leaf: '#8a6233', leafDark: '#6f4c2a',
  },
};

// A smooth line through a list of points, as SVG path text. (The maths is a
// "Catmull-Rom spline": each bend looks at the points before and after it.)
export function curve(points) {
  let d = '';
  for (let i = 0; i < points.length - 1; i += 1) {
    const before = points[i - 1] ?? points[i];
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const after = points[i + 2] ?? points[i + 1];
    d += `C${r1(x1 + (x2 - before[0]) / 6)} ${r1(y1 + (y2 - before[1]) / 6)} ${r1(x2 - (after[0] - x1) / 6)} ${r1(y2 - (after[1] - y1) / 6)} ${x2} ${y2}`;
  }
  return d;
}

// Fixed "random" numbers, so the desert looks the same every time.
export function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

// The dunes with a sharp peak: where the wind piles the sand, a dune has a
// bright side and a dark side, and between them an S-shaped edge (the spine).
// left = bottom left up to the peak, right = peak down to bottom right.
const PEAKS = [
  { tone: 'far', left: [[60, 420], [240, 378], [372, 322], [450, 268]], right: [[450, 268], [528, 324], [660, 380], [840, 420]], spine: [[450, 268], [428, 322], [472, 362], [420, 420]] },
  { tone: 'far', left: [[1190, 420], [1392, 380], [1516, 312], [1600, 246]], right: [[1600, 246], [1684, 306], [1818, 372], [2040, 420]], spine: [[1600, 246], [1574, 306], [1622, 358], [1556, 420]] },
  { tone: 'mid', left: [[880, 452], [1010, 418], [1110, 366], [1182, 316]], right: [[1182, 316], [1248, 356], [1380, 420], [1560, 456]], spine: [[1182, 316], [1160, 360], [1206, 398], [1150, 452]] },
  { tone: 'mid', left: [[380, 456], [560, 424], [700, 366], [782, 322]], right: [[782, 322], [862, 368], [990, 428], [1160, 460]], spine: [[782, 322], [756, 366], [810, 408], [742, 458]] },
  { tone: 'mid', left: [[1500, 470], [1660, 436], [1770, 384], [1850, 344]], right: [[1850, 344], [1920, 384], [2000, 420], [2100, 440]], spine: [[1850, 344], [1826, 388], [1868, 424], [1800, 470]] },
];

const HAZE = [[-20, 352], [180, 326], [360, 344], [560, 320], [780, 340], [980, 318], [1180, 338], [1400, 312], [1620, 336], [1820, 316], [2020, 334]];
const GROUND = [[-20, 462], [240, 440], [520, 426], [760, 434], [1000, 446], [1240, 432], [1500, 420], [1760, 436], [2020, 452]];
// The big front dune, which fills the bottom of a phone at camp.
const FRONT = { left: [[-20, 910], [300, 842], [640, 792], [940, 744], [1180, 700]], right: [[1180, 700], [1400, 730], [1700, 790], [2020, 810]], spine: [[1180, 700], [1120, 800], [1010, 880], [1030, 1000], [920, 1120], [760, 1260], [700, 1420]] };

const start = (points) => `M${points[0][0]} ${points[0][1]}`;

function peak(prefix, dune, crest) {
  const { tone, left, right, spine } = dune;
  const floor = 560;
  const last = (points) => points[points.length - 1];
  return svg('g', {},
    svg('path', { fill: `url(#${prefix}-${tone})`, d: `${start(left)}${curve(left)}${curve(right)}L${last(right)[0]} ${floor}L${left[0][0]} ${floor}Z` }),
    svg('path', { fill: `url(#${prefix}-${tone}-shade)`, d: `${start(left)}${curve(left)}${curve(spine)}L${last(spine)[0]} ${floor}L${left[0][0]} ${floor}Z` }),
    svg('path', { fill: 'none', stroke: crest, 'stroke-width': 2.5, 'stroke-opacity': 0.55, 'stroke-linecap': 'round', d: `${start(right)}${curve(right)}` }),
    svg('path', { fill: 'none', stroke: crest, 'stroke-width': 1.6, 'stroke-opacity': 0.4, 'stroke-linecap': 'round', d: `${start(spine)}${curve(spine)}` }));
}

// Wind ripples: short curved lines that get longer and further apart as the
// sand comes closer.
function ripples(colours, seed) {
  const rnd = seeded(seed);
  const lines = [];
  for (let y = 566; y < 1380; y += 16 + (y - 560) * 0.035) {
    const near = (y - 520) / 860; // 0 far away, 1 close up
    for (let x = -60 + rnd() * 120; x < 2000; x += 150 + rnd() * 240) {
      const w = 34 + near * 120 + rnd() * 50;
      lines.push(`M${r1(x)} ${r1(y + rnd() * 10)}q${r1(w / 4)} ${r1(-5 - near * 8)} ${r1(w / 2)} 0t${r1(w / 2)} 0`);
    }
  }
  return svg('path', { d: lines.join(''), fill: 'none', stroke: colours.ripple, 'stroke-opacity': colours.rippleOpacity, 'stroke-width': 2.6, 'stroke-linecap': 'round' });
}

function stars() {
  const rnd = seeded(7);
  const groups = [[], [], []];
  for (let i = 0; i < 260; i += 1) {
    const y = -700 + rnd() * 1040;
    groups[i % 3].push(svg('circle', { cx: r1(rnd() * 2000), cy: r1(y), r: r1(0.8 + rnd() * rnd() * 2.6), 'fill-opacity': r1(0.35 + rnd() * 0.65) }));
  }
  return groups.map((dots, i) => svg('g', { class: `stars stars-${i}`, fill: '#fff6e2' }, dots));
}

// A crescent moon: a bright disc with a bite taken out of it.
function moon(prefix) {
  return svg('g', { class: 'rises' },
    svg('circle', { cx: 1240, cy: 246, r: 200, fill: `url(#${prefix}-moonglow)` }),
    svg('path', { fill: '#fff6dd', d: 'M1246 196a54 54 0 1 0 40 78a44 44 0 0 1-40-78z' }));
}

function sun(prefix, s, rays) {
  return svg('g', { class: 'rises' },
    svg('circle', { cx: s.x, cy: s.y, r: s.reach, fill: `url(#${prefix}-sunglow)` }),
    rays && svg('g', { fill: s.colour, 'fill-opacity': 0.16 },
      Array.from({ length: 11 }, (_, i) => svg('path', { transform: `rotate(${-100 + i * 20} ${s.x} ${s.y})`, d: `M${s.x - 7} ${s.y - 92}L${s.x - 46} ${s.y - 620}H${s.x + 46}L${s.x + 7} ${s.y - 92}Z` }))),
    svg('circle', { cx: s.x, cy: s.y, r: s.r * 1.5, fill: s.colour, 'fill-opacity': 0.35 }),
    svg('circle', { cx: s.x, cy: s.y, r: s.r, fill: s.colour }));
}

// Thin bands of cloud that catch the light.
function clouds(colour, opacity) {
  return svg('g', { class: 'drifts', fill: colour, 'fill-opacity': opacity },
    ['M560 236q120-14 260 0q-130 10-260 0z', 'M1120 196q150-16 330 0q-160 12-330 0z', 'M300 158q110-12 250 0q-120 10-250 0z',
      'M1450 262q120-12 270 0q-140 10-270 0z', 'M880 284q80-8 190 0q-90 7-190 0z'].map((d) => svg('path', { d })));
}

// A date palm: a bent trunk and drooping leaves. The leaves sway a little
// in the wind (.sways in scene.css), each palm at its own pace (--n).
function palm(colours, x, y, size, flip = 1, n = 0) {
  const leaf = 'M0 0C18-26 56-34 92 6C62-12 28-10 0 0Z';
  const turns = [-62, -34, -8, 20, 44];
  const crown = (side) => turns.map((deg, i) => svg('path', { d: leaf, fill: i % 2 ? colours.leafDark : colours.leaf, transform: `scale(${side} 1) rotate(${deg})` }));
  return svg('g', { transform: `translate(${x} ${y}) scale(${size * flip} ${size})` },
    svg('path', { d: 'M-7 0C-4-50 2-100 16-150L24-148C14-96 8-50 9 0Z', fill: colours.trunk }),
    svg('g', { transform: 'translate(20 -150)' },
      svg('g', { class: 'sways', style: { '--n': String(n) } }, crown(1), crown(-1), svg('path', { d: leaf, fill: colours.leaf, transform: 'rotate(-96)' }))));
}

// A ghaf, the UAE's national tree: thin trunks under a wide soft crown.
function ghaf(colours, x, y, size) {
  const blob = (cx, cy, rx, ry, fill) => svg('ellipse', { cx, cy, rx, ry, fill });
  return svg('g', { transform: `translate(${x} ${y}) scale(${size})` },
    svg('path', { d: 'M-4 0C-6-26-22-40-34-58M-2-4C0-30 4-44 2-70M0-2C6-24 24-38 38-54', fill: 'none', stroke: colours.trunk, 'stroke-width': 7, 'stroke-linecap': 'round' }),
    blob(-40, -70, 40, 22, colours.leafDark), blob(38, -68, 42, 22, colours.leafDark), blob(0, -84, 52, 28, colours.leafDark),
    blob(-30, -80, 34, 18, colours.leaf), blob(34, -80, 34, 18, colours.leaf), blob(4, -98, 38, 18, colours.leaf));
}

// The whole land for one time of day. `time` is 'morning', 'night' or
// 'sunrise'. Returns SVG shapes; scene.js puts the camp on top of them.
// far: things that live far away, in the open desert (the animals). They go
// just behind the palms, trees, front dunes and camp, so the camp is always
// nearer than them.
export function land(time, far = null) {
  const c = TIMES[time];
  const id = time;
  const fade = (name, pair) => gradient(`${id}-${name}`, [[0, pair[0]], [1, pair[1]]]);
  return [
    svg('defs', {},
      gradient(`${id}-sky`, c.sky),
      fade('haze', c.haze), fade('far', c.far), fade('far-shade', c.farShade),
      fade('mid', c.mid), fade('mid-shade', c.midShade),
      gradient(`${id}-ground`, c.ground), fade('front', c.front), fade('front-shade', c.frontShade),
      c.sun && glow(`${id}-sunglow`, [[0, c.sun.glow, 0.95], [0.3, c.sun.glow, 0.5], [1, c.sun.glow, 0]]),
      glow(`${id}-moonglow`, [[0, '#cfe3f7', 0.34], [0.4, '#9fc0e0', 0.12], [1, '#9fc0e0', 0]])),
    // The sky goes far above the box, so the scene can slide down.
    svg('rect', { x: -400, y: -900, width: 2800, height: 900, fill: c.sky[0][1] }),
    svg('rect', { x: -400, y: -2, width: 2800, height: 472, fill: `url(#${id}-sky)` }),
    time === 'night' && stars(),
    time !== 'night' && clouds('#fffaf0', time === 'sunrise' ? 0.7 : 0.55),
    c.sun ? sun(id, c.sun, time === 'sunrise') : moon(id),
    svg('path', { fill: `url(#${id}-haze)`, d: `${start(HAZE)}${curve(HAZE)}V600H-20Z` }),
    PEAKS.filter((p) => p.tone === 'far').map((p) => peak(id, p, c.crest)),
    PEAKS.filter((p) => p.tone === 'mid').map((p) => peak(id, p, c.crest)),
    svg('path', { fill: `url(#${id}-ground)`, d: `${start(GROUND)}${curve(GROUND)}V1500H-20Z` }),
    svg('path', { fill: 'none', stroke: c.crest, 'stroke-width': 3, 'stroke-opacity': 0.5, d: `${start(GROUND)}${curve(GROUND)}` }),
    far,
    palm(c, 1294, 460, 0.84, 1, 0), palm(c, 1340, 466, 0.62, -1, 1), palm(c, 290, 462, 1, 1, 2), palm(c, 226, 470, 0.72, -1, 3),
    ghaf(c, 1560, 478, 1.15), ghaf(c, 560, 452, 0.8),
    svg('path', { fill: `url(#${id}-front)`, d: `${start(FRONT.left)}${curve(FRONT.left)}${curve(FRONT.right)}V1500H-20Z` }),
    svg('path', { fill: `url(#${id}-front-shade)`, 'fill-opacity': 0.85, d: `${start(FRONT.left)}${curve(FRONT.left)}${curve(FRONT.spine)}V1500H-20Z` }),
    svg('path', { fill: 'none', stroke: c.crest, 'stroke-width': 3, 'stroke-opacity': 0.5, d: `${start(FRONT.right)}${curve(FRONT.right)}` }),
    svg('path', { fill: 'none', stroke: c.crest, 'stroke-width': 2.5, 'stroke-opacity': 0.35, d: `${start(FRONT.spine)}${curve(FRONT.spine)}` }),
    ripples(c, time === 'night' ? 5 : 3),
  ].flat();
}

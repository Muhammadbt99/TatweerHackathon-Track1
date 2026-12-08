// The badge medals, drawn as inline SVG (no picture files, no emoji).
//
// Every medal has the same frame: two ribbon straps (water blue and dune
// orange), a scalloped edge, a stitched ring and a round "sky" with a dune
// in it. Only the picture in the middle (the motif) changes.
//
// Locked medals are NOT shown by colour alone: the edge turns dashed, the
// motif fades to a grey ghost and a small lock sits on the medal. The words
// next to each medal say "Earned" or "Not yet" too.
//
// All colours come from the app's CSS colour names (see challenge.css), so
// light and dark mode work by themselves. These functions only touch the
// page when called, so the Node tests can still load this file.

import { svg, r1 } from '../../ui/dom.js';
import { JUG, bottle } from '../../ui/art.js';

const CX = 50; // medal centre
const CY = 82;

// The same camel as in the welcome scene (src/ui/art.js), in a 190 x 136 box.
const CAMEL = 'M40 70C38 55 50 48 60 44C68 28 78 20 88 22C100 24 108 40 116 50C124 54 130 58 134 64C140 70 146 72 150 64C154 52 156 42 160 36C163 31 170 29 176 31C182 33 186 36 186 40C186 43 182 44 178 43L172 43C168 52 166 64 162 76C158 86 150 92 140 92L136 92L138 134L132 134L128 96L120 94L118 134L112 134L110 92C96 94 80 94 66 92L64 134L58 134L56 92L50 90L48 134L42 134L42 86C38 82 38 76 40 70ZM42 66C34 70 32 80 34 92L37 92C36 82 38 74 44 70Z';

// The near dune inside every medal (the sunrise draws it again in front of the sun).
const DUNE_NEAR = 'M18 101Q38 95 56 100T84 98V114H18Z';

// A water drop, centred on 0,0.
const DROP = 'M0 -3.4C-1.8 -0.8 -2.5 0.6 -2.5 1.4A2.5 2.5 0 0 0 2.5 1.4C2.5 0.6 1.8 -0.8 0 -3.4Z';

// Each drawing needs its own id for its clip shape, so two medals on one
// page never mix up their parts.
let drawings = 0;

// A circle with little round bumps all the way round, like a real medal.
// Built from arcs between points on a circle (bumps = how many).
export function scallopPath(cx, cy, radius, bumps) {
  const points = [];
  for (let i = 0; i < bumps; i += 1) {
    const angle = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    points.push([r1(cx + radius * Math.cos(angle)), r1(cy + radius * Math.sin(angle))]);
  }
  const chord = 2 * radius * Math.sin(Math.PI / bumps);
  const bump = r1((chord / 2) * 1.08);
  const arcs = points.map((_, i) => {
    const [x, y] = points[(i + 1) % bumps];
    return `A${bump} ${bump} 0 0 1 ${x} ${y}`;
  });
  return `M${points[0][0]} ${points[0][1]}${arcs.join('')}Z`;
}

// A pointed star with `points` tips (4 = a "guiding star").
function starPath(cx, cy, outer, inner, points = 4) {
  const parts = [];
  for (let i = 0; i < points * 2; i += 1) {
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? outer : inner;
    parts.push(`${i === 0 ? 'M' : 'L'}${r1(cx + rad * Math.cos(angle))} ${r1(cy + rad * Math.sin(angle))}`);
  }
  return `${parts.join('')}Z`;
}

// Sun rays: short lines round a centre, between two angles (in degrees).
function rays(cx, cy, from, to, step, inner, outer) {
  const lines = [];
  for (let deg = from; deg <= to; deg += step) {
    const a = (deg * Math.PI) / 180;
    lines.push(`M${r1(cx + inner * Math.cos(a))} ${r1(cy + inner * Math.sin(a))}L${r1(cx + outer * Math.cos(a))} ${r1(cy + outer * Math.sin(a))}`);
  }
  return svg('path', { class: 'm-ray', d: lines.join('') });
}

const drop = (x, y, scale = 1) => svg('path', { class: 'm-water', d: DROP, transform: `translate(${x} ${y}) scale(${scale})` });

// A small big-jug (the app's jug drawing, scaled down).
function jug(transform) {
  return svg('g', { transform },
    svg('path', { class: 'm-jug', d: JUG.body }),
    svg('path', { class: 'm-jug-rib', d: JUG.ribs }),
    svg('rect', { class: 'm-jug-cap', x: '35', y: '2', width: '30', height: '16', rx: '3' }));
}

// A crescent moon: a disc with a smaller disc (up and to the right) cut
// out of it. The two points where the circles cross are found with the
// usual circle-meets-circle maths, then joined by one arc of each circle.
function crescent(cx, cy, r) {
  const bx = cx + r * 0.45;
  const by = cy - r * 0.35;
  const rb = r * 0.82;
  const d = Math.hypot(bx - cx, by - cy);
  const a = (r * r - rb * rb + d * d) / (2 * d);
  const hh = Math.sqrt(Math.max(0, r * r - a * a));
  const px = cx + (a * (bx - cx)) / d;
  const py = cy + (a * (by - cy)) / d;
  const ox = (-(by - cy) / d) * hh;
  const oy = ((bx - cx) / d) * hh;
  const p1 = `${r1(px + ox)} ${r1(py + oy)}`;
  const p2 = `${r1(px - ox)} ${r1(py - oy)}`;
  return svg('path', { class: 'm-moon', d: `M${p1}A${r} ${r} 0 1 1 ${p2}A${r1(rb)} ${r1(rb)} 0 0 0 ${p1}Z` });
}

// --- the ten motifs -----------------------------------------------------------
const MOTIFS = {
  // Planner: a guiding star over a dotted route across the dunes.
  star: () => [
    svg('path', { class: 'm-route', d: 'M28 104Q40 95 50 100T74 95' }),
    svg('path', { class: 'm-star', d: starPath(50, 74, 15, 5) }),
    svg('path', { class: 'm-star-small', d: starPath(33, 64, 4.5, 1.6) }),
    svg('path', { class: 'm-star-small', d: starPath(67, 62, 3.6, 1.3) }),
  ],
  // Honest count: a clear crescent moon and a star (nothing hidden at night).
  moon: () => [
    crescent(47, 77, 15),
    svg('path', { class: 'm-star-small', d: starPath(66, 66, 5, 1.8) }),
    svg('path', { class: 'm-star-small', d: starPath(62, 88, 3, 1.1) }),
  ],
  // Jug crew: two big jugs standing on the dune.
  jugs: () => [
    jug('translate(31 66) scale(0.15)'),
    jug('translate(49 60) scale(0.18)'),
  ],
  // First pour: a jug tipping water into a cup.
  pour: () => [
    jug('translate(61 68) rotate(108) scale(0.12)'),
    drop(60, 84, 0.75),
    drop(60.8, 90.5, 0.65),
    svg('path', { class: 'm-cup', d: 'M53 95H68L66 106H55Z' }),
    svg('path', { class: 'm-water', d: 'M54.2 99H66.8L66 106H55Z' }),
  ],
  // Day counter: the sun coming up behind the dune.
  sunrise: (clip) => [
    rays(50, 97, 195, 345, 30, 17, 23),
    svg('circle', { class: 'm-sun', cx: '50', cy: '97', r: '13' }),
    svg('path', { class: 'ch-dune', d: DUNE_NEAR, 'clip-path': `url(#${clip})` }),
  ],
  // Refill regular: an oasis palm next to its water.
  palm: () => [
    svg('ellipse', { class: 'm-water', cx: '57', cy: '101', rx: '15', ry: '3.4' }),
    svg('path', { class: 'm-trunk', d: 'M45 101Q42 86 50 69' }),
    svg('path', { class: 'm-frond', d: 'M50 69Q40 62 31 69M50 69Q60 62 69 69M50 69Q43 59 35 59M50 69Q58 59 66 60M50 69Q50 61 52 56' }),
    svg('circle', { class: 'm-sil', cx: '48.4', cy: '71.5', r: '1.8' }),
    svg('circle', { class: 'm-sil', cx: '52', cy: '71.8', r: '1.8' }),
  ],
  // Every-day counter: the sun and the moon, joined by a dotted path of days.
  'sun-moon': () => [
    svg('path', { class: 'm-route', d: 'M37 83Q50 92 63 83' }),
    rays(36, 72, 0, 330, 45, 9, 12.5),
    svg('circle', { class: 'm-sun', cx: '36', cy: '72', r: '6.5' }),
    crescent(64, 71, 9),
  ],
  // Bin check: a camp bin with tally marks (every bottle counted).
  bin: () => [
    svg('g', { transform: 'translate(55 59) rotate(14) scale(0.5)' }, bottle()),
    svg('path', { class: 'm-bin', d: 'M37 75H63L60 103H40Z' }),
    svg('rect', { class: 'm-bin', x: '34', y: '70', width: '32', height: '5.5', rx: '2' }),
    svg('path', { class: 'm-tally', d: 'M43 81V97M47.5 81V97M52 81V97M56.5 81V97M41 94L59 84' }),
  ],
  // Trip complete: the tent with a flag on top of the dune.
  tent: () => [
    svg('path', { class: 'm-pole', d: 'M52 72V56' }),
    svg('path', { class: 'm-flag', d: 'M52 56.5L64 60.5L52 64.5Z' }),
    svg('path', { class: 'm-tent', d: 'M34 99L52 71L70 99Z' }),
    svg('path', { class: 'm-tent-shade', d: 'M34 99L52 71L46 99Z' }),
    svg('path', { class: 'm-door', d: 'M48.5 99L52.5 86L56.5 99Z' }),
  ],
  // Camel friend: a camel walking over the dune under a star.
  camel: () => [
    svg('path', { class: 'm-star-small', d: starPath(33, 63, 4.5, 1.6) }),
    svg('path', { class: 'm-sil', d: CAMEL, transform: 'translate(25 62) scale(0.27)' }),
  ],
};

export const MOTIF_NAMES = Object.keys(MOTIFS);

// The small lock on a locked medal.
function lock() {
  return svg('g', { class: 'ch-lock' },
    svg('circle', { class: 'ch-lock-bg', cx: '78', cy: '108', r: '11' }),
    svg('path', { class: 'ch-lock-shackle', d: 'M74.6 107V104.4a3.4 3.4 0 0 1 6.8 0V107' }),
    svg('rect', { class: 'ch-lock-body', x: '72.5', y: '106.5', width: '11', height: '8.5', rx: '1.8' }));
}

// One medal. size is the CSS class: 'big' (badge screen), 'mid' or 'small'.
// The picture is decoration (aria-hidden): the badge name is always written
// next to it.
export function medal(motif, { earned = false, size = 'big' } = {}) {
  drawings += 1;
  const clip = `ch-clip-${drawings}`;
  const draw = MOTIFS[motif] ?? MOTIFS.star;
  return svg('svg', {
    class: ['ch-medal', `ch-medal-${size}`, earned ? 'is-earned' : 'is-locked'],
    viewBox: '0 0 100 124',
    'aria-hidden': 'true',
    focusable: 'false',
  },
  svg('defs', {}, svg('clipPath', { id: clip }, svg('circle', { cx: CX, cy: CY, r: '28' }))),
  // Ribbon straps.
  svg('path', { class: 'ch-strap-b', d: 'M78 2H60L41 47H59Z' }),
  svg('path', { class: 'ch-strap-a', d: 'M22 2H40L59 47H41Z' }),
  // Medal edge, stitched ring and the round sky.
  svg('path', { class: 'ch-edge', d: scallopPath(CX, CY, 35, 18) }),
  svg('circle', { class: 'ch-ring', cx: CX, cy: CY, r: '31.5' }),
  svg('circle', { class: 'ch-face', cx: CX, cy: CY, r: '28' }),
  // The dune inside the medal, clipped to the round sky.
  svg('g', { 'clip-path': `url(#${clip})` },
    svg('path', { class: 'ch-dune-far', d: 'M18 96Q34 88 50 93T84 90V114H18Z' }),
    svg('path', { class: 'ch-dune', d: DUNE_NEAR })),
  svg('g', { class: 'ch-motif' }, draw(clip)),
  svg('circle', { class: 'ch-face-line', cx: CX, cy: CY, r: '28' }),
  !earned && lock());
}

// A tiny medal for the progress strip: filled when earned, a dashed empty
// ring when not (so it is not shown by colour alone).
export function miniMedal(earned) {
  return svg('svg', { class: ['ch-mini', earned ? 'is-earned' : 'is-locked'], viewBox: '0 0 40 40', 'aria-hidden': 'true', focusable: 'false' },
    earned
      ? [
        svg('path', { class: 'ch-edge', d: scallopPath(20, 20, 16, 12) }),
        svg('circle', { class: 'ch-face', cx: '20', cy: '20', r: '10.5' }),
        svg('path', { class: 'm-star', d: starPath(20, 20, 8, 2.8) }),
      ]
      : [
        svg('circle', { class: 'ch-mini-ring', cx: '20', cy: '20', r: '15' }),
        svg('circle', { class: 'ch-mini-dot', cx: '20', cy: '20', r: '3' }),
      ]);
}

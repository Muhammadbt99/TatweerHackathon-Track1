// The things at the camp: the tent, the campfire, and WHERE the jugs and
// bottles go. The "where" functions are plain maths (no page), so the tests
// can check that the picture never shows something the numbers don't say.

import { svg, r1 } from '../ui/dom.js';
import { gradient, glow, JUG } from '../ui/art.js';
import { seeded } from './land.js';

// --- the tent ------------------------------------------------------------------
// Its front bottom corner is at (0, 0).
const ROOF = 'M70-150L215-138Q245-70 285-14L150 4Q105-80 70-150Z';
const FRONT = 'M70-150Q32-70 0 0L150 4Q105-80 70-150Z';
const DOOR = 'M72-112Q54-52 40 1L106 3Q90-54 72-112Z';

export function tent(time, x, y) {
  const lit = time === 'night';
  const id = `${time}-tent`;
  const roof = lit ? [[0, '#e0a25c'], [1, '#8a5237']] : [[0, '#fffdf6'], [1, '#f4dcb2']];
  const front = lit ? [[0, '#c57b43'], [1, '#f0ad5e']] : [[0, '#e9cfa3'], [1, '#d3ad78']];
  const door = lit ? [[0, '#ffcf7a'], [0.55, '#ffe9b0'], [1, '#fff6d8']] : [[0, '#2a1508'], [1, '#5a3218']];
  const line = (d, colour, width, opacity = 1) => svg('path', { d, fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-opacity': opacity, 'stroke-linecap': 'round' });
  return svg('g', { transform: `translate(${x} ${y})` },
    svg('defs', {}, gradient(`${id}-roof`, roof), gradient(`${id}-front`, front), gradient(`${id}-door`, door),
      glow(`${id}-glow`, [[0, '#ffc46b', 0.6], [0.5, '#f0894a', 0.2], [1, '#f0894a', 0]])),
    lit && svg('ellipse', { cx: 130, cy: -60, rx: 290, ry: 190, fill: `url(#${id}-glow)` }),
    !lit && svg('path', { d: 'M0 0L-150 22C-60 26 60 20 150 5Z', fill: '#6b2a0c', 'fill-opacity': 0.3 }),
    line('M70-150L-46 6M215-138L338-8M70-150L-20 12', lit ? '#c99a6c' : '#7a4a22', 1.8, 0.7),
    svg('path', { d: ROOF, fill: `url(#${id}-roof)` }),
    line('M118-146Q152-74 195-4M167-142Q200-72 240-9', lit ? '#6d3d26' : '#b98d57', 1.6, 0.45),
    svg('path', { d: FRONT, fill: `url(#${id}-front)` }),
    svg('path', { d: DOOR, fill: `url(#${id}-door)` }),
    // The door flaps, tied back.
    svg('path', { d: 'M72-112Q54-52 40 1L22 1Q48-46 72-112Z', fill: lit ? '#f7c57c' : '#fbe9c9' }),
    svg('path', { d: 'M72-112Q90-54 106 3L126 3Q98-46 72-112Z', fill: lit ? '#b4703e' : '#c9a069' }),
    // A lamp hanging inside at night; a rug in the day.
    lit ? svg('circle', { cx: 73, cy: -62, r: 7, fill: '#fffdf0' }) : svg('path', { d: 'M46 2L58-18H90L100 3Z', fill: '#c4501d' }),
    line('M70-150L215-138', lit ? '#ffdca0' : '#fffef9', 3.5),
    line('M70-150V-176', '#7a4a22', 3),
    svg('path', { d: 'M71-176L106-167L71-157Z', fill: '#ea1870' }));
}

// --- the campfire -----------------------------------------------------------------
export const FIRE = { x: 1088, y: 572 };

export function fire() {
  const { x, y } = FIRE;
  const log = (turn) => svg('rect', { x: -38, y: -6, width: 76, height: 12, rx: 6, fill: '#3a2014', transform: `rotate(${turn})` });
  return svg('g', {},
    svg('defs', {}, glow('fire-glow', [[0, '#ffb45e', 0.75], [0.28, '#f0894a', 0.36], [1, '#f0894a', 0]])),
    svg('ellipse', { class: 'firelight', cx: x, cy: y, rx: 330, ry: 150, fill: 'url(#fire-glow)' }),
    svg('g', { transform: `translate(${x} ${y})` },
      svg('g', { class: 'flames' },
        svg('path', { d: 'M0 2C-30 0-34-30-18-50C-14-38-8-38-8-46C-10-66 0-82 10-92C8-72 30-60 29-32C28-12 18 2 0 2Z', fill: '#f0692a' }),
        svg('path', { d: 'M0 2C-20 0-22-22-10-36C-8-28-3-28-2-36C-2-48 4-56 9-62C8-46 22-38 20-20C19-6 12 2 0 2Z', fill: '#ffab3d' }),
        svg('path', { d: 'M1 2C-9 1-11-12-4-20C0-26 4-32 5-38C8-26 13-22 12-11C11-2 7 2 1 2Z', fill: '#fff1b8' })),
      log(14), log(-14),
      svg('g', { class: 'sparks', fill: '#ffcf7a' }, [[-22, -96, 2.4], [16, -118, 2], [30, -84, 1.8], [-8, -132, 1.6]].map(([cx, cy, r]) => svg('circle', { cx, cy, r })))));
}

// --- the jugs on the plan -----------------------------------------------------------
const MAX_PICTURES = 40; // more than this and each picture stands for several jugs
const SCALES = [1, 2, 5, 10, 20, 50];

// How many jugs one picture stands for, so we never draw more than 40.
export function jugScale(jugs) {
  return SCALES.find((k) => Math.ceil(jugs / k) <= MAX_PICTURES) ?? SCALES[SCALES.length - 1];
}

// How full each jug picture is (0 to 1): the water fills the first jug,
// then the next, so only the last one can be part full.
export function jugLevels({ totalLitres, jugLitres, jugs }) {
  const scale = jugScale(jugs);
  const cap = jugLitres * scale;
  const pictures = Math.max(1, Math.ceil(jugs / scale));
  return Array.from({ length: pictures }, (_, i) => Math.min(1, Math.max(0, (totalLitres - i * cap) / cap)));
}

// Where the jugs stand: one row of up to 7, then rows behind it. The front
// row comes last, so the part-full jug is always in front.
export function jugSpots(count) {
  const rows = count <= 7 ? 1 : count <= 18 ? 2 : count <= 30 ? 3 : 4;
  const perRow = Math.ceil(count / rows);
  const width = Math.min([0, 64, 48, 40, 34][rows], 560 / (perRow * 1.16));
  const spots = [];
  for (let row = rows - 1; row >= 0; row -= 1) { // back row first
    const here = row === 0 ? count - perRow * (rows - 1) : perRow;
    const size = width * (1 - row * 0.06);
    for (let i = 0; i < here; i += 1) {
      spots.push({
        x: 1000 + (i - (here - 1) / 2) * size * 1.16 - size / 2,
        y: 646 - row * width * 0.62 - size * (JUG.height / JUG.width),
        width: size,
      });
    }
  }
  return spots;
}

// --- the bottles on the sand ----------------------------------------------------------
const MAX_BOTTLES = 60;
const BOTTLE_SCALES = [1, 2, 5, 10, 20, 50, 100];

// What to draw on the Result screen. `expected` = the bottles the family's
// old habit would have used on this trip, `now` = bottles this trip. Either
// can be null (unknown).
export function bottleCounts({ expected, now }) {
  const isCount = (n) => Number.isInteger(n) && n >= 0;
  if (!isCount(now) && !isCount(expected)) return { scale: 1, kept: 0, avoided: 0 };
  const compare = isCount(expected) && isCount(now);
  const biggest = compare ? Math.max(expected, now) : (isCount(now) ? now : expected);
  const scale = BOTTLE_SCALES.find((k) => Math.ceil(biggest / k) <= MAX_BOTTLES) ?? BOTTLE_SCALES[BOTTLE_SCALES.length - 1];
  // A real bottle never disappears from the picture by rounding.
  const pictures = (n) => (n > 0 ? Math.max(1, Math.round(n / scale)) : 0);
  const total = pictures(biggest);
  const kept = isCount(now) ? Math.min(total, pictures(now)) : total;
  return { scale, kept, avoided: total - kept };
}

// Scattered spots on the sand, in a loose grid so bottles never hide each
// other. turn = how far the bottle has tipped over.
export function bottleSpots(count, { left = 705, right = 1295, top = 556, bottom = 640, seed = 11 } = {}) {
  if (count === 0) return [];
  const rnd = seeded(seed);
  const rows = count <= 8 ? 1 : count <= 20 ? 2 : count <= 36 ? 3 : 4;
  const perRow = Math.ceil(count / rows);
  const gap = Math.min(92, (right - left) / perRow);
  const middle = (left + right) / 2;
  const spots = [];
  for (let row = 0; row < rows; row += 1) {
    const here = Math.min(perRow, count - row * perRow);
    for (let i = 0; i < here; i += 1) {
      spots.push({
        x: r1(middle + (i - (here - 1) / 2) * gap + (row % 2 ? gap * 0.3 : -gap * 0.1) + (rnd() - 0.5) * gap * 0.4),
        y: r1((rows === 1 ? bottom - 24 : top + (row * (bottom - top)) / (rows - 1)) + (rnd() - 0.5) * 14),
        turn: Math.round((rnd() < 0.5 ? -1 : 1) * (64 + rnd() * 34)),
        scale: r1(Math.min(1.5, Math.max(0.75, gap / 44)) * 100) / 100,
      });
    }
  }
  return spots;
}

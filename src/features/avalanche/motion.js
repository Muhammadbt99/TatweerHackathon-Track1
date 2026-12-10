// WHERE things go and WHEN: the pile of bottles, the row of jugs, and the
// timing of the whole show. Pure maths (no page, no canvas), so the tests
// can check it. stage.js draws what these functions say.
//
// The whole animation is a function of time: given a time t (in seconds),
// bottlePose() and jugPose() say where each thing is. Nothing is stored
// from frame to frame, so a resize or a slow frame can never break it.

import { seeded } from '../../scene/land.js';

// A bottle is drawn 20 x 50 (src/ui/art.js), so it is 0.4 times as thick as long.
export const BOTTLE_RATIO = 0.4;
// Bottles lie on their side. Each one takes this much room in the pile,
// as parts of its length (a little overlap looks like a real heap).
const CELL_W = 0.86;
const CELL_H = 0.44;

// The pile: `count` bottles lying in rows inside a `width` x `height` box,
// filling it from the bottom (the floor is y = height). Bottles are in
// landing order: bottom row first, and each row from the middle outwards,
// so a half-full top row makes a heap in the middle.
// Uses typed arrays: one block of memory per show, nothing per frame.
export function pileLayout(count, { width, height, maxLength = 170, seed = 7 }) {
  // The biggest bottle that still lets `count` of them fill the box.
  let length = Math.sqrt((width * height) / (Math.max(1, count) * CELL_W * CELL_H));
  length = Math.max(4, Math.min(length, maxLength, height * 0.3, width * 0.45));
  let cols;
  let rows;
  for (let tries = 0; ; tries += 1) {
    cols = Math.max(1, Math.floor(width / (length * CELL_W)));
    rows = Math.ceil(count / cols);
    if (rows * length * CELL_H <= height || tries > 80 || length <= 4) break;
    length *= 0.97;
  }
  const colW = width / cols;
  const rowH = length * CELL_H;
  const rnd = seeded(seed);
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const angle = new Float32Array(count);
  const spin = new Float32Array(count);
  const drift = new Float32Array(count);
  let i = 0;
  for (let row = 0; row < rows && i < count; row += 1) {
    const here = Math.min(cols, count - i);
    const middleFirst = Array.from({ length: cols }, (_, c) => [Math.abs(c - (cols - 1) / 2) + rnd() * cols * 0.3, c])
      .sort((a, b) => a[0] - b[0]).slice(0, here);
    const shift = (row % 2 ? -0.25 : 0.25) * colW;
    for (const [, c] of middleFirst) {
      x[i] = Math.min(width, Math.max(0, (c + 0.5) * colW + (cols > 1 ? shift : 0) + (rnd() - 0.5) * colW * 0.4));
      y[i] = Math.min(height, height - rowH * (row + 0.5) + (rnd() - 0.5) * rowH * 0.6);
      angle[i] = (rnd() < 0.5 ? -1 : 1) * (Math.PI / 2) + (rnd() - 0.5) * 1.1;
      spin[i] = (rnd() - 0.5) * 3;
      drift[i] = (rnd() - 0.5) * colW * 0.8;
      i += 1;
    }
  }
  return { count, length, thickness: length * BOTTLE_RATIO, rows, cols, height, x, y, angle, spin, drift };
}

// The jugs standing on the floor (y = bottom), between `top` and `bottom`.
// One row of up to 6; more stand in two rows, the back row first (so it is
// drawn first, and the part-full jug is the last one, in front).
// Each spot is the top corner of the jug's 100 x 200 box and its width.
export function jugLayout(count, { width, top = 0, bottom, maxWidth = 220 }) {
  if (count <= 0) return [];
  const rows = count <= 6 ? 1 : 2;
  const perRow = Math.ceil(count / rows);
  const gap = 0.22;
  const room = Math.max(40, bottom - top);
  const w = Math.min((width * 0.86) / (perRow + (perRow - 1) * gap), (room * 0.95) / (rows === 1 ? 2 : 2.66), maxWidth);
  const spots = [];
  for (let row = rows - 1; row >= 0; row -= 1) {
    const here = row === 0 ? count - perRow * (rows - 1) : perRow;
    const size = w * (1 - row * 0.12);
    const rowWidth = here * size + (here - 1) * gap * size;
    const start = (width - rowWidth) / 2;
    for (let i = 0; i < here; i += 1) {
      spots.push({ x: start + i * size * (1 + gap), y: bottom - row * w * 0.9 - size * 2, w: size });
    }
  }
  return spots;
}

// When everything happens, in seconds from the start. The rain lasts 2 to
// 5 seconds whatever the count, so 6 bottles and 378 bottles both feel quick.
export function timeline(bottlesDrawn, jugsDrawn) {
  const fall = 0.9; // a bottle falling the whole height
  const rain = Math.min(5, Math.max(2, 1.6 + bottlesDrawn * 0.009));
  const settle = 0.35; // the little bounce after landing
  const firstLand = fall;
  const lastLand = fall + (bottlesDrawn > 1 ? rain : 0);
  const sweepStart = lastLand + settle + 1; // a moment to look at the heap
  const sweep = 0.9;
  const jugsStart = sweepStart + sweep;
  const jugFall = 0.7;
  const jugGap = Math.min(0.3, 1.6 / Math.max(1, jugsDrawn));
  const jugBounce = 0.5;
  const jugsLanded = jugsStart + jugFall + jugGap * Math.max(0, jugsDrawn - 1);
  const end = jugsLanded + jugBounce;
  return { fall, rain, settle, firstLand, lastLand, sweepStart, sweep, jugsStart, jugFall, jugGap, jugBounce, jugsLanded, end };
}

// When bottle i (of n) lands. Landing times go up evenly with i, so the
// pile always grows from the bottom and no bottle lands in mid-air.
export function landTime(i, n, tl) {
  return tl.firstLand + (n > 1 ? (tl.rain * i) / (n - 1) : 0);
}

// How many of the n bottles have landed by time t.
export function landedBy(t, n, tl) {
  if (n <= 0 || t < tl.firstLand) return 0;
  if (n === 1) return 1;
  return Math.min(n, Math.floor(((t - tl.firstLand) / tl.rain) * (n - 1) + 1e-9) + 1);
}

// Where bottle i is at time t. Writes into `out` (no new object per frame):
// { visible, x, y, angle, settled }. It falls from above the top, faster
// and faster (gravity), turns as it falls, then bounces a little.
export function bottlePose(pile, i, t, tl, out) {
  const startY = -pile.length;
  const tx = pile.x[i];
  const ty = pile.y[i];
  const distance = ty - startY;
  const gravity = (2 * (pile.height + pile.length)) / (tl.fall * tl.fall);
  const falling = Math.sqrt((2 * distance) / gravity);
  const land = landTime(i, pile.count, tl);
  const spawn = land - falling;
  out.visible = t >= spawn;
  out.settled = false;
  if (t < land) {
    const e = Math.max(0, t - spawn);
    const left = 1 - e / falling;
    out.x = tx + pile.drift[i] * left;
    out.y = startY + 0.5 * gravity * e * e;
    out.angle = pile.angle[i] + pile.spin[i] * left;
    return out;
  }
  const k = t - land;
  out.x = tx;
  out.angle = pile.angle[i];
  if (k < tl.settle) {
    const hop = Math.min(pile.thickness * 0.8, distance * 0.06);
    out.y = ty - hop * Math.exp(-k * 9) * Math.abs(Math.sin(k * 18));
  } else {
    out.y = ty;
    out.settled = true;
  }
  return out;
}

// Where jug j is at time t: { visible, y, settled } (x never changes).
export function jugPose(spot, j, t, tl, out) {
  const land = tl.jugsStart + tl.jugFall + j * tl.jugGap;
  const spawn = land - tl.jugFall;
  const startY = -spot.w * 2.2;
  out.visible = t >= spawn;
  out.settled = false;
  if (t < land) {
    const share = Math.max(0, (t - spawn) / tl.jugFall);
    out.y = startY + (spot.y - startY) * share * share;
    return out;
  }
  const k = t - land;
  if (k < tl.jugBounce) {
    out.y = spot.y - spot.w * 0.16 * Math.exp(-k * 7) * Math.abs(Math.sin(k * 13));
  } else {
    out.y = spot.y;
    out.settled = true;
  }
  return out;
}

// The show's stage at time t: 'rain', 'sweep', 'jugs' (once the first jug
// has landed) or 'done'.
export function phaseAt(t, tl) {
  if (t >= tl.end) return 'done';
  if (t >= tl.jugsStart + tl.jugFall) return 'jugs';
  if (t >= tl.sweepStart) return 'sweep';
  return 'rain';
}

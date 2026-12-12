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
// Bottles lie on their side. A bottle is a capsule: a line with round ends.
// For the maths it is five circles along its length, each as wide as the
// bottle is thick, so two bottles can be tested for touching with simple sums.
const TILT = 0.3; // how far a bottle may lean from flat, in radians
const SPOTS = [-0.3, -0.15, 0, 0.15, 0.3]; // the circles, as parts of the length from the middle
const HEAP = 0.06; // a small push towards the middle, so the pile makes a heap

// Drops `count` bottles of this `length`, one after another, each one falling
// straight down until it rests on the floor or on bottles already landed. So
// bottles never overlap, and a bottle always lands on what came before it.
// Each one picks the lowest place along the floor, with a small pull to the
// middle. Fills x, y, angle, drift and spin (the falling look), and says how
// high the heap got (`top`: 0 or more means it fits inside the box).
function dropBottles(pile, { width, height, length, seed }) {
  const { count, x, y, angle, spin, drift } = pile;
  const rnd = seeded(seed);
  const r = (length * BOTTLE_RATIO) / 2;
  const cell = r * 2; // circles are sorted into columns this wide, so a bottle only looks at its neighbours
  const columns = Array.from({ length: Math.ceil(width / cell) + 3 }, () => []);
  const cx = new Float32Array(count * SPOTS.length);
  const cy = new Float32Array(count * SPOTS.length);
  const dx = new Float32Array(SPOTS.length);
  const dy = new Float32Array(SPOTS.length);
  let top = height;
  for (let i = 0; i < count; i += 1) {
    const a = (rnd() < 0.5 ? -1 : 1) * (Math.PI / 2) + (rnd() - 0.5) * 2 * TILT;
    const phase = rnd();
    spin[i] = (rnd() - 0.5) * 3;
    drift[i] = (rnd() - 0.5) * length * 0.3;
    let reach = 0;
    let low = -Infinity;
    for (let k = 0; k < SPOTS.length; k += 1) {
      dx[k] = -Math.sin(a) * SPOTS[k] * length;
      dy[k] = Math.cos(a) * SPOTS[k] * length;
      reach = Math.max(reach, Math.abs(dx[k]));
      low = Math.max(low, dy[k]);
    }
    const from = Math.min(width / 2, reach + r);
    const to = Math.max(width / 2, width - reach - r);
    const steps = Math.max(1, Math.round((to - from) / (length * 0.9)));
    let bestScore = Infinity;
    let bestX = width / 2;
    let bestY = height;
    for (let s = 0; s <= steps; s += 1) {
      const px = from + ((s + phase - 0.5) / steps) * (to - from);
      const tryX = Math.min(to, Math.max(from, px));
      let rest = height - r - low; // lowest it can go: the floor
      for (let k = 0; k < SPOTS.length; k += 1) {
        const sx = tryX + dx[k];
        const col = Math.floor(sx / cell) + 1;
        for (let c = col - 1; c <= col + 1; c += 1) {
          const here = columns[c];
          for (let m = here ? here.length - 1 : -1; m >= 0; m -= 1) {
            const j = here[m];
            const gap = sx - cx[j];
            if (gap > -cell && gap < cell) rest = Math.min(rest, cy[j] - Math.sqrt(cell * cell - gap * gap) - dy[k]);
          }
        }
      }
      const score = -rest + Math.abs(tryX - width / 2) * HEAP;
      if (score < bestScore) { bestScore = score; bestX = tryX; bestY = rest; }
    }
    for (let k = 0; k < SPOTS.length; k += 1) {
      const j = i * SPOTS.length + k;
      cx[j] = bestX + dx[k];
      cy[j] = bestY + dy[k];
      columns[Math.floor(cx[j] / cell) + 1].push(j);
    }
    x[i] = bestX;
    y[i] = bestY;
    angle[i] = a;
    top = Math.min(top, bestY - r - low); // (low is also the biggest upward reach)
    if (top < 0 && length > 4) break; // too big for the box: no need to go on
  }
  return top;
}

// The pile: `count` bottles lying in a `width` x `height` box, heaped from
// the bottom (the floor is y = height). Bottles are in landing order, and
// none overlaps another (they are dropped one by one, see dropBottles).
// The bottle length is the biggest that still fits them all in the box.
// Uses typed arrays: one block of memory per show, nothing per frame.
export function pileLayout(count, { width, height, maxLength = 170, seed = 7 }) {
  const most = Math.max(4, Math.min(maxLength, height * 0.3, width * 0.45));
  let length = Math.min(most, Math.sqrt((width * height * 0.7) / (Math.max(1, count) * BOTTLE_RATIO)));
  const pile = {
    count, height,
    x: new Float32Array(count),
    y: new Float32Array(count),
    angle: new Float32Array(count),
    spin: new Float32Array(count),
    drift: new Float32Array(count),
  };
  for (let tries = 0; tries < 60; tries += 1) {
    if (dropBottles(pile, { width, height, length, seed }) >= 0 || length <= 4) break;
    length = Math.max(4, length * 0.94);
  }
  const cols = Math.max(1, Math.floor(width / (length * 0.95)));
  return { ...pile, length, thickness: length * BOTTLE_RATIO, rows: Math.ceil(count / cols), cols };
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
    // The sideways drift and the turn fade out early, so the bottle comes
    // straight down, and flat, onto the bottles below it.
    const ease = left * left * left;
    out.x = tx + pile.drift[i] * ease;
    out.y = startY + 0.5 * gravity * e * e;
    out.angle = pile.angle[i] + pile.spin[i] * ease;
    return out;
  }
  const k = t - land;
  out.x = tx;
  out.angle = pile.angle[i];
  if (k < tl.settle) {
    // A small bounce. When bottles land close together the next one sits on
    // this one almost at once, so the bounce is smaller (no overlap).
    const gap = pile.count > 1 ? tl.rain / (pile.count - 1) : Infinity;
    const hop = Math.min(pile.thickness * 0.3, distance * 0.06) * Math.min(1, gap / 0.2);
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

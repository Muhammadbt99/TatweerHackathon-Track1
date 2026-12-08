// The bottle pile on the Results screen.
//
// It starts as the pile the family's OLD habit would have made on THIS trip
// (same people and days), then the bottles they avoided fade to dashed
// outlines, leaving the pile they really threw away. If they used MORE
// bottles than before, the extra ones are added with stripes instead.
//
// The numbers here are only for the picture; the exact numbers are always
// written next to it in words.

import { svg, r1 } from '../ui/dom.js';
import { bottle, BOTTLE } from '../ui/art.js';

const VIEW_WIDTH = 360;
const MAX_PICTURES = 60;
const SCALES = [1, 2, 5, 10, 20, 50, 100];

// How many small bottles the family's OLD habit (last trip's bottles per
// person per day) would have used on THIS trip. tripResults() rounds the
// avoided bottles, so adding back the counted ones gives that number.
export function oldHabitBottles(results) {
  if (results.bottlesAvoided === null || results.bottlesCounted === null) return null;
  return results.bottlesAvoided + results.bottlesCounted;
}

// What to draw. `expected` = the old habit's bottles for this trip,
// `now` = bottles this trip. Either can be null (unknown).
export function pileCounts({ expected, now }) {
  const known = [expected, now].filter((n) => Number.isInteger(n) && n >= 0);
  if (known.length === 0) return null;
  const biggest = Math.max(...known);
  const scale = SCALES.find((k) => Math.ceil(biggest / k) <= MAX_PICTURES) ?? SCALES[SCALES.length - 1];
  // A real bottle never disappears from the picture by rounding.
  const pics = (n) => (n > 0 ? Math.max(1, Math.round(n / scale)) : 0);
  if (!Number.isInteger(expected) || expected < 0) {
    return { scale, kept: pics(now), avoided: 0, extra: 0, compare: false };
  }
  if (!Number.isInteger(now) || now < 0) {
    return { scale, kept: pics(expected), avoided: 0, extra: 0, compare: false };
  }
  if (now <= expected) {
    const total = pics(expected);
    const kept = Math.min(total, pics(now));
    return { scale, kept, avoided: total - kept, extra: 0, compare: true };
  }
  const base = pics(expected);
  return { scale, kept: base, avoided: 0, extra: Math.max(1, pics(now) - base), compare: true };
}

// Fixed "random" numbers, so the pile looks the same every time.
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

// A heap is rows of bottles: the bottom row has `base` bottles and each row
// above has 2 fewer and sits low on the one under it, like a heap of rubbish.
const rowSizes = (base) => {
  const rows = [];
  for (let n = base; n > 0; n -= 2) rows.push(n);
  return rows;
};
const sum = (list) => list.reduce((a, b) => a + b, 0);

// The narrowest heap that holds n bottles.
function heapBase(n) {
  let base = 1;
  while (sum(rowSizes(base)) < n) base += 1;
  return base;
}

// Positions in the heap. Each spot knows its row and how far it is from the middle.
function heapSpots(total) {
  const rows = rowSizes(heapBase(total));
  const spots = [];
  rows.forEach((inRow, row) => {
    for (let k = 0; k < inRow; k += 1) spots.push({ row, offset: k - (inRow - 1) / 2 });
  });
  return { rows, spots };
}

// Draws the pile. Returns { root, play } where play() starts the fade.
export function createBottlePile(counts) {
  const total = counts.kept + counts.avoided + counts.extra;
  const { rows, spots } = heapSpots(total);
  const side = rows[0];
  const pad = 10;
  const width = Math.min(26, (VIEW_WIDTH - 2 * pad) / (side * 1.22));
  const height = width * (BOTTLE.height / BOTTLE.width);
  const dx = width * 1.22;
  const dy = height * 0.42;
  const viewHeight = pad + height + (rows.length - 1) * dy + 16;
  const groundY = viewHeight - 12;
  const rnd = seeded(11);

  // Which spots stay solid: a smaller heap in the middle of the bottom
  // rows, so the "now" pile looks like a pile too.
  const keptRows = rowSizes(heapBase(counts.kept));
  const keptPerRow = [];
  let left = counts.kept;
  rows.forEach((inRow, row) => {
    const take = Math.min(keptRows[row] ?? 0, inRow, left);
    keptPerRow.push(take);
    left -= take;
  });
  // Fill any left-overs on the next rows up, so every kept bottle shows.
  for (let row = 0; left > 0 && row < rows.length; row += 1) {
    const add = Math.min(rows[row] - keptPerRow[row], left);
    keptPerRow[row] += add;
    left -= add;
  }

  const order = [];
  for (let row = 0; row < rows.length; row += 1) {
    const inRow = spots.filter((s) => s.row === row).sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset) || a.offset - b.offset);
    inRow.forEach((spot, i) => order.push({ ...spot, kept: i < keptPerRow[row] }));
  }

  // Only the first `total` spots are used (the triangle can have spare room
  // at the top); kept ones first, then avoided or extra ones.
  const kept = order.filter((s) => s.kept);
  const others = order.filter((s) => !s.kept).sort((a, b) => a.row - b.row || Math.abs(a.offset) - Math.abs(b.offset));
  const used = [
    ...kept.map((s) => ({ ...s, kind: 'kept' })),
    ...others.slice(0, counts.avoided + counts.extra).map((s) => ({ ...s, kind: counts.extra > 0 ? 'extra' : 'avoided' })),
  ];

  const bottles = used
    .sort((a, b) => b.row - a.row) // draw top rows first, so lower rows overlap them
    .map((spot, i) => {
      const x = VIEW_WIDTH / 2 + spot.offset * dx - width / 2 + (rnd() - 0.5) * width * 0.25;
      const y = groundY - height - spot.row * dy;
      const tilt = (rnd() - 0.5) * 34;
      const scale = width / BOTTLE.width;
      return svg('g', {
        class: ['pile-bottle', `is-${spot.kind}`],
        transform: `translate(${r1(x)} ${r1(y)}) rotate(${r1(tilt)} ${r1(width / 2)} ${r1(height)}) scale(${r1(scale * 100) / 100})`,
        style: { '--i': String(i % 30) },
      },
      bottle({ className: 'pile-solid' }),
      // The dashed outline left behind by an avoided bottle.
      svg('path', { class: 'pile-ghost', d: 'M7 5h6v4c0 3 4 4 4 8v29c0 2-2 4-4 4H7c-2 0-4-2-4-4V17c0-4 4-5 4-8z' }));
    });

  const root = svg('svg', {
    class: 'bottle-pile',
    viewBox: `0 0 ${VIEW_WIDTH} ${r1(viewHeight)}`,
    'aria-hidden': 'true',
    focusable: 'false',
  },
  svg('defs', {},
    svg('pattern', { id: 'pile-extra', width: '6', height: '6', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      svg('rect', { class: 'extra-bg', width: '6', height: '6' }),
      svg('rect', { class: 'extra-stripe', width: '2.5', height: '6' }))),
  svg('ellipse', { class: 'pile-ground', cx: String(VIEW_WIDTH / 2), cy: r1(groundY + 2), rx: r1(Math.min(VIEW_WIDTH / 2 - 4, (side * dx) / 2 + 18)), ry: '8' }),
  bottles);

  // Start with the old-habit pile, then let the avoided bottles fade.
  root.classList.add('is-before');
  function play() {
    root.getBoundingClientRect();
    root.classList.remove('is-before');
  }
  return { root, play };
}

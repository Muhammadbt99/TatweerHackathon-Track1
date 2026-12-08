// The live jug picture on the Plan screen.
// It shows the right number of big 18.9 L jugs, and fills them with the
// planned litres: plain water for what the family will use, striped water
// for the 10% spill reserve, and empty space left in the last jug.
// When the plan changes, the water level slides to the new height
// (CSS animates it; there is no animation if the phone asks for less motion).

import { svg, r1 } from '../ui/dom.js';
import { jugDefs, fillableJug, setJugLevel, JUG } from '../ui/art.js';
import { languageInfo } from '../strings.js';

const PREFIX = 'planjug';
const VIEW_WIDTH = 360;
const MAX_PICTURES = 40; // more than this and each picture stands for several jugs
const SCALES = [1, 2, 5, 10, 20, 50];

// How many jugs one picture stands for, so we never draw more than 40.
export function jugScale(jugs) {
  return SCALES.find((k) => Math.ceil(jugs / k) <= MAX_PICTURES) ?? SCALES[SCALES.length - 1];
}

// How full each jug picture is. Water fills the first jug, then the next…
// Returns [{ used, reserve }] as shares of one picture (0 to 1).
export function jugLevels({ usedLitres, reserveLitres, jugLitres, pictures, scale = 1 }) {
  const cap = jugLitres * scale;
  const levels = [];
  for (let i = 0; i < pictures; i += 1) {
    const start = i * cap;
    const used = Math.min(1, Math.max(0, (usedLitres - start) / cap));
    const full = Math.min(1, Math.max(0, (usedLitres + reserveLitres - start) / cap));
    levels.push({ used, reserve: full - used });
  }
  return levels;
}

// Rows and sizes: a few big jugs, or many smaller ones.
// The jugs fill in reading order: left to right in English, right to left
// in Arabic (rtl), so the last, part-full jug is always at the end.
export function layout(count, rtl = false) {
  let cols = 8;
  if (count <= 4) cols = Math.max(1, count);
  else if (count <= 8) cols = 4;
  else if (count <= 15) cols = 5;
  else if (count <= 24) cols = 6;
  else if (count <= 35) cols = 7;
  const pad = 8;
  // A few jugs are drawn bigger, so one jug does not look lost.
  const biggest = count <= 2 ? 92 : count <= 4 ? 76 : 66;
  const width = Math.min(biggest, (VIEW_WIDTH - 2 * pad) / (cols + 0.3 * (cols - 1)));
  const gap = width * 0.3;
  const height = width * (JUG.height / JUG.width);
  const rowGap = width * 0.28;
  const rows = Math.ceil(count / cols);
  const spots = [];
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, count - row * cols);
    const col = rtl ? inRow - 1 - (i % cols) : i % cols;
    const rowWidth = inRow * width + (inRow - 1) * gap;
    spots.push({
      x: (VIEW_WIDTH - rowWidth) / 2 + col * (width + gap),
      y: pad + row * (height + rowGap),
    });
  }
  return { spots, width, height, viewHeight: 2 * pad + rows * height + (rows - 1) * rowGap + 6 };
}

export function createJugPicture() {
  const layer = svg('g');
  const root = svg('svg', { class: 'jug-picture', 'aria-hidden': 'true', focusable: 'false', viewBox: `0 0 ${VIEW_WIDTH} 160` },
    svg('defs', {}, jugDefs(PREFIX)),
    layer);
  let jugs = [];
  let shape = '';
  let last = [];

  // result = planWater(...) output, or null for "no plan yet" (one empty jug).
  function update(result) {
    const scale = result ? jugScale(result.jugs) : 1;
    // planWater already rounded the jugs up exactly (in millilitres).
    const pictures = result ? Math.max(1, Math.ceil(result.jugs / scale)) : 1;
    const levels = result
      ? jugLevels({ usedLitres: result.subtotalLitres, reserveLitres: result.reserveLitres, jugLitres: result.jugLitres, pictures, scale })
      : [{ used: 0, reserve: 0 }];

    const rtl = languageInfo().dir === 'rtl';
    const plan = layout(pictures, rtl);
    const key = `${pictures} ${rtl}`;
    if (key !== shape) {
      // New number of jugs: draw them again. Each new jug starts at the level
      // the jug in its place had before, so the change still animates.
      shape = key;
      root.setAttribute('viewBox', `0 0 ${VIEW_WIDTH} ${r1(plan.viewHeight)}`);
      jugs = plan.spots.map((spot) => fillableJug(PREFIX, { x: spot.x, y: spot.y, scale: plan.width / JUG.width }));
      const shadows = plan.spots.map((spot) => svg('ellipse', {
        class: 'jug-ground',
        cx: r1(spot.x + plan.width / 2),
        cy: r1(spot.y + plan.height),
        rx: r1(plan.width * 0.62),
        ry: r1(plan.width * 0.09),
      }));
      layer.replaceChildren(...shadows, ...jugs.map((jug) => jug.group));
      jugs.forEach((jug, i) => setJugLevel(jug, last[i]?.used ?? 0, last[i]?.reserve ?? 0));
      // Make the browser notice the starting level before we set the new one.
      root.getBoundingClientRect();
    }
    jugs.forEach((jug, i) => setJugLevel(jug, levels[i].used, levels[i].reserve));
    jugs.forEach((jug, i) => jug.group.classList.toggle('is-empty', levels[i].used + levels[i].reserve === 0));
    last = levels;
    return { scale, pictures };
  }

  // Empties the jugs and fills them again (used when the screen opens).
  function replay() {
    if (!root.isConnected) return;
    root.classList.add('no-animation');
    jugs.forEach((jug) => setJugLevel(jug, 0, 0));
    root.getBoundingClientRect();
    root.classList.remove('no-animation');
    root.getBoundingClientRect();
    jugs.forEach((jug, i) => setJugLevel(jug, last[i].used, last[i].reserve));
  }

  return { root, update, replay };
}

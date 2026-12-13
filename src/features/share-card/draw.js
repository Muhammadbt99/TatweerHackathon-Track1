// Draws the share picture on a <canvas>: 1080 x 1350 pixels, the size of a
// WhatsApp status or an Instagram post (4:5).
//
// Two halves:
// 1. layoutCard() decides WHERE each line goes and how big. It is pure: it
//    gets a `measure(text, font)` function instead of a canvas, so the Node
//    tests can check that every line fits, in English and in Arabic.
// 2. paintCard() and makeCardPicture() do the real drawing in the browser.
//
// Nothing here touches the page when the file is imported (Node loads it).

import { svg } from '../../ui/dom.js';
import { jug, jugDefs } from '../../ui/art.js';
import { LAND, TIMES } from '../../scene/land.js';
import { painting } from '../../scene/scene.js';
import { person, familySpots } from '../../scene/people.js';
import { languageInfo } from '../../strings.js';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;
export const FILE_NAME = 'refill-camp-result.png';

// The colours of the words (the same as the app's, see src/ui/base.css).
// A test checks they are easy to read on the sunrise sky and the front dune.
export const COLOURS = {
  ink: '#2a1508',
  muted: '#573415',
  duneInk: '#8a2f0c',
  waterInk: '#05568a',
  plastic: '#ea1870',
  plasticInk: '#a80b4e',
  action: '#05588e',
  onAction: '#ffffff',
  onDune: '#fff4e6',
  frontDune: '#7a2d12', // the dark sand under the credit line
};

const DISPLAY = '"Reem Kufi", "Readex Pro", sans-serif';
const TEXT = '"Readex Pro", "Segoe UI", sans-serif';

// How each kind of line looks, at full size. lh = line height (x size).
// before/after = space above and below, in pixels.
const STYLES = {
  brand: { family: DISPLAY, weight: 700, size: 50, lh: 1.25, colour: 'duneInk', after: 4 },
  eyebrow: { family: TEXT, weight: 500, size: 42, lh: 1.3, colour: 'muted', after: 26 },
  big: { family: DISPLAY, weight: 700, size: 250, lh: 0.94, colour: 'tone', after: 0 },
  bigWords: { family: DISPLAY, weight: 700, size: 70, lh: 1.18, colour: 'ink', after: 22 },
  detail: { family: TEXT, weight: 400, size: 42, lh: 1.36, colour: 'ink', after: 14 },
  badge: { family: TEXT, weight: 700, size: 42, lh: 1.3, colour: 'onAction', before: 10, after: 18 },
  size: { family: TEXT, weight: 500, size: 40, lh: 1.35, colour: 'muted', before: 10, after: 4 },
  link: { family: TEXT, weight: 600, size: 32, lh: 1.3, colour: 'onDune', after: 2 },
  footer: { family: TEXT, weight: 400, size: 32, lh: 1.3, colour: 'onDune', after: 0 },
  watermark: { family: DISPLAY, weight: 700, size: 360, lh: 1, colour: 'plastic' },
};

// The big number's colour says the same as its words (never colour alone):
// water blue for fewer bottles, plastic pink for more, brown otherwise.
const TONES = { good: 'waterInk', bad: 'plasticInk', neutral: 'duneInk' };
export function toneFor(kind) {
  if (kind === 'held' || kind === 'fewer') return 'good';
  if (kind === 'more') return 'bad';
  return 'neutral';
}

// Where things go. Text flows down from FLOW_TOP and must end above
// FLOW_END, so it never runs into the camp. The credit line and
// link sit on the dark front dune, between BAND_TOP and BAND_BOTTOM.
export const BOX = {
  pad: 88,
  flowTop: 92,
  flowEnd: 905,
  bandTop: 1196,
  bandBottom: 1312,
};
const TEXT_WIDTH = CARD_WIDTH - 2 * BOX.pad;
const FLOW_ROLES = new Set(['brand', 'eyebrow', 'big', 'bigWords', 'detail', 'badge', 'size']);
const BAND_ROLES = new Set(['link', 'footer']);
const BADGE = { padX: 30, padY: 16, tick: 44, gap: 14 };
const MIN_SCALE = 0.6;

export function fontFor(role, size = STYLES[role].size) {
  const s = STYLES[role];
  return `${s.weight} ${Math.round(size)}px ${s.family}`;
}

// Reem Kufi has very narrow spaces ("RefillCamp"), so its words get a
// little extra room. Used for drawing and measuring alike.
export function wordSpacingFor(font) {
  if (!font.includes('Reem Kufi')) return '0px';
  return `${Math.round(Number(/(\d+)px/.exec(font)[1]) * 0.12)}px`;
}

// Splits text into rows that fit maxWidth, breaking only at spaces (this
// works for Arabic too). A single word wider than maxWidth gets its own
// row; layoutCard then makes everything smaller until it fits.
export function wrapWords(text, maxWidth, measure) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const rows = [];
  let row = '';
  for (const word of words) {
    const test = row ? `${row} ${word}` : word;
    if (row && measure(test) > maxWidth) {
      rows.push(row);
      row = word;
    } else {
      row = test;
    }
  }
  if (row) rows.push(row);
  return rows;
}

// Like wrapWords, but evens out the rows, so a title never ends with one
// lonely word ("plastic water bottles on this / trip"). It looks for the
// narrowest width that still needs the same number of rows.
export function balancedWrap(text, maxWidth, measure) {
  const rows = wrapWords(text, maxWidth, measure);
  if (rows.length < 2) return rows;
  let lo = maxWidth / 2;
  let hi = maxWidth;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) / 2;
    if (wrapWords(text, mid, measure).length > rows.length) lo = mid;
    else hi = mid;
  }
  return wrapWords(text, hi, measure);
}

// One try at a given scale (1 = full size). Returns the drawing steps and
// whether everything fitted.
function tryLayout(lines, measure, { dir, tone, scale }) {
  const rtl = dir === 'rtl';
  const startX = rtl ? CARD_WIDTH - BOX.pad : BOX.pad;
  const align = rtl ? 'right' : 'left';
  const colourOf = (style) => COLOURS[style.colour === 'tone' ? TONES[tone] ?? TONES.good : style.colour];
  const ops = [];
  let fits = true;

  // A block of rows (one line, wrapped). Returns the rows and their height.
  const block = (line, maxWidth, size) => {
    const font = fontFor(line.role, size);
    const rows = balancedWrap(line.text, maxWidth, (t) => measure(t, font));
    for (const row of rows) if (measure(row, font) > maxWidth) fits = false;
    return { font, rows, lineHeight: size * STYLES[line.role].lh };
  };

  // --- the main text, top to bottom ---
  let y = BOX.flowTop;
  for (const line of lines.filter((l) => FLOW_ROLES.has(l.role))) {
    const style = STYLES[line.role];
    const size = Math.round(style.size * scale);
    y += (style.before ?? 0) * scale;
    if (line.role === 'badge') {
      // A pill: tick + words, so "goal reached" is not shown by colour only.
      const inner = TEXT_WIDTH - 2 * BADGE.padX - BADGE.tick - BADGE.gap;
      const b = block(line, inner, size);
      const textWidth = Math.max(...b.rows.map((row) => measure(row, b.font)));
      const w = Math.min(TEXT_WIDTH, textWidth + 2 * BADGE.padX + BADGE.tick + BADGE.gap);
      const h = b.rows.length * b.lineHeight + 2 * BADGE.padY;
      const x = rtl ? startX - w : startX;
      ops.push({ kind: 'badge', x, y, w, h, rtl });
      const textX = rtl ? startX - BADGE.padX - BADGE.tick - BADGE.gap : startX + BADGE.padX + BADGE.tick + BADGE.gap;
      b.rows.forEach((row, i) => {
        ops.push({ kind: 'text', role: 'badge', text: row, font: b.font, colour: colourOf(style), x: textX, y: y + BADGE.padY + (i + 0.5) * b.lineHeight, align, direction: dir });
      });
      y += h;
    } else {
      const b = block(line, TEXT_WIDTH, size);
      for (const row of b.rows) {
        ops.push({ kind: 'text', role: line.role, text: row, font: b.font, colour: colourOf(style), x: startX, y: y + b.lineHeight / 2, align, direction: dir });
        y += b.lineHeight;
      }
    }
    y += (style.after ?? 0) * scale;
  }
  if (y > BOX.flowEnd) fits = false;

  // --- the credit line and link, on the front dune, bottom up ---
  let bottom = BOX.bandBottom;
  for (const line of lines.filter((l) => BAND_ROLES.has(l.role)).reverse()) {
    const style = STYLES[line.role];
    const b = block(line, TEXT_WIDTH, Math.round(style.size * Math.max(scale, 0.85)));
    for (const row of [...b.rows].reverse()) {
      // A web address reads left to right, even on an Arabic card.
      ops.push({ kind: 'text', role: line.role, text: row, font: b.font, colour: colourOf(style), x: startX, y: bottom - b.lineHeight / 2, align, direction: line.role === 'link' ? 'ltr' : dir });
      bottom -= b.lineHeight;
    }
    bottom -= style.after ?? 0;
  }
  if (bottom < BOX.bandTop) fits = false;

  // --- the EXAMPLE stamp, across the middle (example mode only) ---
  const stamp = lines.find((l) => l.role === 'watermark');
  if (stamp) {
    let size = STYLES.watermark.size;
    while (size > 60 && measure(stamp.text, fontFor('watermark', size)) > CARD_WIDTH * 0.86) size -= 10;
    ops.push({ kind: 'watermark', text: stamp.text, font: fontFor('watermark', size), colour: COLOURS.plastic, x: CARD_WIDTH / 2, y: CARD_HEIGHT * 0.46, direction: dir });
  }

  return { ops, fits, scale, flowBottom: y, bandTop: bottom };
}

// Finds the biggest size (from 100% down to 60%) where everything fits.
export function layoutCard(lines, measure, { dir = 'ltr', tone = 'good' } = {}) {
  for (let scale = 1; scale > MIN_SCALE; scale = Math.round((scale - 0.04) * 100) / 100) {
    const plan = tryLayout(lines, measure, { dir, tone, scale });
    if (plan.fits) return plan;
  }
  return tryLayout(lines, measure, { dir, tone, scale: MIN_SCALE });
}

// --- painting (browser only) -------------------------------------------------

// The app's own sunrise scene (src/scene/), with the family and their jugs,
// as a picture the canvas can draw. null if this phone can't do that.
async function loadScene() {
  const jugs = [1075, 1150, 1225].map((x) => jug('cardjug', { x, y: 646 - 148, scale: 0.74 }).group);
  const scene = painting('sunrise',
    svg('defs', {}, jugDefs('cardjug')),
    familySpots(4).map((spot, i) => person(i, { ...spot, x: spot.x + 70 })),
    svg('path', { d: 'M1300 640q-150 18-330 22q120-22 300-34z', fill: '#6b2a0c', 'fill-opacity': 0.28 }),
    jugs);
  // A still picture: the walking animals would stand at the edge, so leave them out.
  scene.querySelectorAll('.animals').forEach((group) => group.remove());
  scene.setAttribute('width', LAND.width);
  scene.setAttribute('height', LAND.height);
  const picture = new Image();
  picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(scene))}`;
  try {
    await picture.decode();
    return picture;
  } catch {
    return null;
  }
}

// How the scene sits on the card: its horizon (330 down in the scene) is
// 905 down the card, and the middle of the camp is in the middle.
const FRAME = { scale: 0.88, horizon: 330, at: 905 };

function paintScene(ctx, picture, rtl) {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  const { sky, ground } = TIMES.sunrise;
  ctx.fillStyle = sky[0][1];
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (rtl) { // mirrored, like the app's own scene in Arabic
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }
  if (picture) {
    const { scale, horizon, at } = FRAME;
    ctx.drawImage(picture, W / 2 - LAND.middle * scale, at - horizon * scale, LAND.width * scale, LAND.height * scale);
  } else {
    ctx.fillStyle = ground[1][1]; // a plain dune is better than no picture
    ctx.fillRect(0, FRAME.at, W, H);
  }
  ctx.restore();

  // The front dune: dark sand, so the credit line is easy to read.
  const dune = ctx.createLinearGradient(0, 1150, 0, 1240);
  dune.addColorStop(0, '#9a3f1b');
  dune.addColorStop(1, COLOURS.frontDune);
  ctx.fillStyle = dune;
  ctx.beginPath();
  ctx.moveTo(0, 1190);
  ctx.bezierCurveTo(200, 1164, 420, 1166, 600, 1184);
  ctx.bezierCurveTo(780, 1200, 930, 1180, W, 1166);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
}

// A rectangle with round corners. (ctx.roundRect does this too, but older
// phones don't have it.)
function roundedRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A rounded pill with a tick, for "Goal reached".
function paintBadge(ctx, op) {
  ctx.save();
  ctx.fillStyle = COLOURS.action;
  ctx.beginPath();
  roundedRect(ctx, op.x, op.y, op.w, op.h, Math.min(28, op.h / 2));
  ctx.fill();
  // The tick from the app's icons (24 x 24), drawn at the start side.
  const tickX = op.rtl ? op.x + op.w - BADGE.padX - BADGE.tick : op.x + BADGE.padX;
  const s = BADGE.tick / 24;
  ctx.translate(tickX, op.y + op.h / 2 - BADGE.tick / 2);
  ctx.scale(s, s);
  ctx.strokeStyle = COLOURS.onAction;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M5 12.5l4.5 4.5L19 7.5'));
  ctx.restore();
}

function paintText(ctx, op) {
  ctx.font = op.font;
  ctx.wordSpacing = wordSpacingFor(op.font);
  ctx.fillStyle = op.colour;
  ctx.textAlign = op.align;
  ctx.textBaseline = 'middle';
  ctx.direction = op.direction;
  ctx.fillText(op.text, op.x, op.y);
}

// A big, see-through EXAMPLE stamp, turned a little, on top of everything.
function paintWatermark(ctx, op) {
  ctx.save();
  ctx.translate(op.x, op.y);
  ctx.rotate(-0.32);
  ctx.font = op.font;
  ctx.wordSpacing = '0px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = op.direction;
  ctx.globalAlpha = 0.26;
  ctx.fillStyle = op.colour;
  ctx.fillText(op.text, 0, 0);
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 5;
  ctx.strokeStyle = op.colour;
  ctx.lineJoin = 'round';
  ctx.strokeText(op.text, 0, 0);
  ctx.restore();
}

// Draws the whole picture from a layout. Returns nothing.
export function paintCard(ctx, plan, picture, dir = 'ltr') {
  paintScene(ctx, picture, dir === 'rtl');
  for (const op of plan.ops) {
    if (op.kind === 'badge') paintBadge(ctx, op);
    if (op.kind === 'text') paintText(ctx, op);
  }
  for (const op of plan.ops) if (op.kind === 'watermark') paintWatermark(ctx, op);
}

// Waits until our own fonts are ready for exactly these words, so the
// picture is never drawn in a fallback font. The fonts are split into an
// English file and an Arabic file, and the browser only fetches the one
// the words need, so we pass the words in. Gives up after `waitMs` and
// draws anyway (a picture in a plainer font beats no picture).
export async function waitForFonts(lines, waitMs = 4000) {
  const fonts = globalThis.document?.fonts;
  if (!fonts?.load) return false;
  const loads = lines
    .filter((line) => STYLES[line.role])
    .map((line) => fonts.load(fontFor(line.role), line.text).catch(() => []));
  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(resolve, waitMs); });
  await Promise.race([Promise.all(loads), timeout]);
  clearTimeout(timer);
  return lines.every((line) => !STYLES[line.role] || fonts.check(fontFor(line.role), line.text));
}

// canvas.toBlob, as a promise. Rejects if the phone gives no picture.
function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (!canvas.toBlob) {
      reject(new Error('toBlob is not supported'));
      return;
    }
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no picture'))), 'image/png');
  });
}

// Makes the picture. Returns { canvas, blob, fontsReady }.
// lang decides the writing direction; kind decides the big number's colour.
export async function makeCardPicture(lines, { lang = 'en', kind = 'held' } = {}) {
  const dir = languageInfo(lang).dir;
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  canvas.dir = dir;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas is not supported');
  const fontsReady = await waitForFonts(lines);
  const measure = (text, font) => {
    ctx.font = font;
    ctx.wordSpacing = wordSpacingFor(font);
    return ctx.measureText(text).width;
  };
  const plan = layoutCard(lines, measure, { dir, tone: toneFor(kind) });
  paintCard(ctx, plan, await loadScene(), dir);
  const blob = await canvasToBlob(canvas);
  return { canvas, blob, fontsReady };
}

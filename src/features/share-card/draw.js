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

import { JUG } from '../../ui/art.js';
import { languageInfo } from '../../strings.js';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;
export const FILE_NAME = 'refill-camp-result.png';

// The app's own colours, copied from the daytime values in src/ui/base.css
// (the names match). A canvas can't use CSS variables directly, and the
// picture should look the same whoever opens it, so it always uses the
// daytime look. A test checks every value here is really in base.css.
export const COLOURS = {
  sky: '#fde8c6',
  skyLow: '#f6c27e',
  glow: '#ffd98f',
  sun: '#fff7e2',
  far1: '#f1ba80',
  far2: '#e5975a',
  dune: '#c4501d',
  duneDeep: '#8f3611',
  duneLight: '#f0894a',
  duneInk: '#9a3a12',
  onDune: '#fff4e6',
  ink: '#2a1508',
  muted: '#69431f',
  water: '#0a81cb',
  waterDeep: '#05588e',
  waterLight: '#93d5f8',
  waterInk: '#05568a',
  action: '#05588e',
  onAction: '#ffffff',
  plastic: '#ea1870',
  plasticInk: '#a80b4e',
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
  code: { family: TEXT, weight: 500, size: 40, lh: 1.35, colour: 'muted', after: 4 },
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
// FLOW_END, so it never runs into the jugs and dunes. The credit line and
// link sit on the dark front dune, between BAND_TOP and BAND_BOTTOM.
export const BOX = {
  pad: 88,
  flowTop: 92,
  flowEnd: 905,
  bandTop: 1196,
  bandBottom: 1312,
};
const TEXT_WIDTH = CARD_WIDTH - 2 * BOX.pad;
const FLOW_ROLES = new Set(['brand', 'eyebrow', 'big', 'bigWords', 'detail', 'badge', 'size', 'code']);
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

// The dunes are drawn for left-to-right. On an Arabic card the whole scene
// is mirrored, so the jugs stay on the far ("end") side of the text.
function paintScene(ctx, rtl) {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  ctx.save();
  if (rtl) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }

  // Golden-hour sky.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, COLOURS.sky);
  sky.addColorStop(0.5, COLOURS.sky);
  sky.addColorStop(0.82, COLOURS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Low sun with a soft glow, half behind the far dunes.
  const glow = ctx.createRadialGradient(330, 1020, 0, 330, 1020, 320);
  glow.addColorStop(0, `${COLOURS.glow}f2`);
  glow.addColorStop(1, `${COLOURS.glow}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 640, W, 720);
  ctx.fillStyle = COLOURS.sun;
  ctx.beginPath();
  ctx.arc(330, 1020, 62, 0, Math.PI * 2);
  ctx.fill();

  const shape = (fill, draw) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    draw();
    ctx.fill();
  };
  const line = (stroke, width, alpha, draw) => {
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    draw();
    ctx.stroke();
    ctx.restore();
  };

  // Far dunes, paler with distance.
  shape(COLOURS.far1, () => {
    ctx.moveTo(0, 1010);
    ctx.bezierCurveTo(180, 975, 380, 1000, 560, 992);
    ctx.bezierCurveTo(740, 984, 880, 955, W, 978);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
  });
  const far2Top = () => {
    ctx.moveTo(0, 1060);
    ctx.bezierCurveTo(150, 1030, 330, 1026, 470, 1044);
    ctx.bezierCurveTo(610, 1060, 820, 1030, W, 1050);
  };
  shape(COLOURS.far2, () => {
    far2Top();
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
  });
  line(COLOURS.sun, 3, 0.35, far2Top);

  // The camp dune: sunlit face, shadowed slip face and a bright crest.
  const crest = () => {
    ctx.moveTo(470, 1092);
    ctx.bezierCurveTo(640, 1098, 820, 1080, W, 1098);
  };
  shape(COLOURS.dune, () => {
    ctx.moveTo(0, 1128);
    ctx.bezierCurveTo(160, 1104, 330, 1090, 470, 1092);
    ctx.bezierCurveTo(640, 1098, 820, 1080, W, 1098);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
  });
  ctx.save();
  ctx.globalAlpha = 0.6;
  shape(COLOURS.duneDeep, () => {
    ctx.moveTo(0, 1128);
    ctx.bezierCurveTo(160, 1104, 330, 1090, 470, 1092);
    ctx.bezierCurveTo(420, 1120, 360, 1170, 330, H);
    ctx.lineTo(0, H);
  });
  ctx.restore();
  line(COLOURS.duneLight, 4, 1, crest);
  for (const [x, y, w] of [[560, 1130, 46], [650, 1122, 56], [600, 1150, 40], [720, 1144, 34]]) {
    line(COLOURS.duneDeep, 3, 0.4, () => {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 7, x + w, y);
    });
  }

  // Two refill jugs on the dune, each with its shadow. JUG is the same
  // drawing the app uses (src/ui/art.js), so the picture matches the app.
  paintJugShadow(ctx, 900, 1136, 92);
  paintJug(ctx, { x: 905, y: 960, scale: 0.88 });
  paintJug(ctx, { x: 790, y: 910, scale: 1.12 });

  // Front dune in shadow: the band where the credit line sits.
  const frontTop = () => {
    ctx.moveTo(0, 1182);
    ctx.bezierCurveTo(200, 1164, 420, 1170, 600, 1186);
    ctx.bezierCurveTo(780, 1200, 930, 1176, W, 1170);
  };
  shape(COLOURS.duneDeep, () => {
    frontTop();
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
  });
  line(COLOURS.dune, 4, 1, frontTop);
  ctx.restore();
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

function paintJugShadow(ctx, cx, cy, rx) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = COLOURS.duneDeep;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The 18.9 L jug from art.js (a 100 x 200 drawing), at x, y and a size.
function paintJug(ctx, { x, y, scale }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const body = new Path2D(JUG.body);
  // Plastic catches light on the right and darkens on the left.
  const fill = ctx.createLinearGradient(0, 0, 100, 0);
  fill.addColorStop(0, COLOURS.waterDeep);
  fill.addColorStop(0.55, COLOURS.water);
  fill.addColorStop(1, COLOURS.waterLight);
  ctx.fillStyle = fill;
  ctx.fill(body);
  const stroke = (d, colour, width, alpha) => {
    ctx.save();
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D(d));
    ctx.restore();
  };
  stroke(JUG.ribs, COLOURS.waterDeep, 2.5, 0.28);
  stroke(JUG.ribsLight, '#ffffff', 2, 0.25);
  stroke(JUG.shine, '#ffffff', 6, 0.55);
  stroke(JUG.body, COLOURS.waterDeep, 3, 0.9);
  // The cap.
  ctx.fillStyle = COLOURS.waterDeep;
  ctx.beginPath();
  roundedRect(ctx, 35, 2, 30, 16, 3);
  roundedRect(ctx, 32, 14, 36, 6, 2);
  ctx.fill();
  stroke('M40 6v8', '#ffffff', 3, 0.5);
  ctx.restore();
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
export function paintCard(ctx, plan, dir = 'ltr') {
  paintScene(ctx, dir === 'rtl');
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
  paintCard(ctx, plan, dir);
  const blob = await canvasToBlob(canvas);
  return { canvas, blob, fontsReady };
}

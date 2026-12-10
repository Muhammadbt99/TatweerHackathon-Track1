// THE PICTURE: a canvas where the bottles rain down and pile up, are swept
// away, and the big jugs drop in. motion.js says where everything is at
// each moment; this file only draws it.
//
// Why a canvas (not SVG): up to 400 bottles move at once, and a canvas
// draws them as pictures, not as hundreds of page elements.
//
// Kept smooth on a cheap phone:
// - one bottle is drawn once, into a small hidden canvas (the "sprite"),
//   and then copied, which is much faster than drawing its shapes again;
// - a bottle that has stopped bouncing is copied once into a hidden "pile"
//   canvas, so each frame draws the pile in one go, plus the falling ones;
// - nothing big is made while it runs (motion.js uses typed arrays, and
//   the pose objects are reused);
// - at most 2 canvas pixels per screen pixel, even on 3x phones.
//
// Nothing here runs until play() is called, and it stops by itself when the
// screen is closed (the canvas is no longer on the page).

import { h } from '../../ui/dom.js';
import { INK, BOTTLE, JUG } from '../../ui/art.js';
import { pileLayout, jugLayout, timeline, bottlePose, jugPose, landedBy, phaseAt } from './motion.js';
import { counterAt } from './numbers.js';

const MAX_DPR = 2;
const SAND = '#f2c58a';
const SAND_EDGE = '#dc9a55';

export function createStage({ label, rtl = false, reserveTop = () => 0, onCount = () => {}, onPhase = () => {} }) {
  const canvas = h('canvas', { class: 'avalanche-canvas', role: 'img', 'aria-label': label });
  const pileCanvas = h('canvas');
  const sprite = h('canvas');
  let g = null; // the canvas's drawing tools
  let pg = null; // the pile's drawing tools
  let paths = null;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let ground = 0; // the y of the sand

  let show = null; // { numbers, reduced, t0 }
  let pile = null;
  let jugs = [];
  let tl = null;
  let baked = 0; // bottles already copied into the pile canvas
  let shown = -1; // the number on the counter
  let phase = 'idle';
  let raf = 0;
  const pose = { visible: false, x: 0, y: 0, angle: 0, settled: false };
  const jPose = { visible: false, y: 0, settled: false };

  // --- sizes ---------------------------------------------------------------------
  function measure() {
    const w = canvas.clientWidth;
    const hh = canvas.clientHeight;
    if (!w || !hh) return false;
    if (!g) {
      g = canvas.getContext('2d');
      pg = pileCanvas.getContext('2d');
      paths = makePaths(g);
    }
    dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    W = w;
    H = hh;
    ground = H - Math.min(36, Math.max(10, H * 0.05));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    pileCanvas.width = canvas.width;
    pileCanvas.height = canvas.height;
    if (show) layout();
    return true;
  }

  // Where the bottles and jugs go for this size. In the before/after picture
  // (reduced motion) the heap takes the inline-start side and the jugs the other.
  function layout() {
    const n = show.numbers;
    const top = Math.min(ground * 0.68, reserveTop());
    if (show.reduced) {
      const pileW = W * 0.56;
      pile = pileLayout(n.bottlesDrawn, { width: pileW, height: ground, maxLength: 120 });
      pile.offset = rtl ? W - pileW : 0;
      const jugsW = W * 0.38;
      jugs = jugLayout(n.jugsDrawn, { width: jugsW, top, bottom: ground, maxWidth: 160 });
      const shift = rtl ? 0 : W - jugsW;
      for (const spot of jugs) spot.x += shift;
    } else {
      pile = pileLayout(n.bottlesDrawn, { width: W, height: ground });
      pile.offset = 0;
      jugs = jugLayout(n.jugsDrawn, { width: W, top, bottom: ground });
    }
    makeSprite(pile.length);
    pg.setTransform(1, 0, 0, 1, 0, 0);
    pg.clearRect(0, 0, pileCanvas.width, pileCanvas.height);
    baked = 0;
  }

  // --- drawing --------------------------------------------------------------------
  function makeSprite(length) {
    const k = (length / BOTTLE.height) * dpr;
    sprite.width = Math.ceil(BOTTLE.width * k) + 2;
    sprite.height = Math.ceil(BOTTLE.height * k) + 2;
    const s = sprite.getContext('2d');
    s.setTransform(k, 0, 0, k, 1, 1);
    drawBottle(s, makePaths(s));
  }

  // Copies the bottle sprite, centred on (x, y) and turned.
  function stamp(c, x, y, angle) {
    const cos = Math.cos(angle) * dpr;
    const sin = Math.sin(angle) * dpr;
    c.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
    const sw = sprite.width / dpr;
    const sh = sprite.height / dpr;
    c.drawImage(sprite, -sw / 2, -sh / 2, sw, sh);
  }

  function floor() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = SAND;
    g.fillRect(0, ground, W, H - ground);
    g.fillStyle = SAND_EDGE;
    g.fillRect(0, ground, W, 2);
  }

  function clear() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    floor();
  }

  function drawJugs(t) {
    jugs.forEach((spot, j) => {
      const y = t === Infinity ? spot.y : jugPose(spot, j, t, tl, jPose).y;
      if (t !== Infinity && !jPose.visible) return;
      drawJugAt(g, paths, spot, y, show.numbers.jugLevels[j] ?? 1, dpr, ground);
    });
  }

  // One frame of the show at time t (seconds).
  function drawAt(t) {
    clear();
    const n = pile.count;
    if (t < tl.sweepStart) {
      // Bottles that have stopped go into the pile, in order (so the newer
      // ones are always on top).
      while (baked < n && bottlePose(pile, baked, t, tl, pose).settled) {
        stamp(pg, pose.x, pose.y, pose.angle);
        baked += 1;
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(pileCanvas, 0, 0);
      for (let i = baked; i < n; i += 1) {
        bottlePose(pile, i, t, tl, pose);
        if (pose.visible) stamp(g, pose.x, pose.y, pose.angle);
      }
    } else if (t < tl.sweepStart + tl.sweep) {
      while (baked < n) { // anything not in the pile yet goes in now
        bottlePose(pile, baked, Infinity, tl, pose);
        stamp(pg, pose.x, pose.y, pose.angle);
        baked += 1;
      }
      sweep((t - tl.sweepStart) / tl.sweep);
    }
    if (t >= tl.jugsStart) drawJugs(t);
    const value = counterAt({ landed: landedBy(t, n, tl), drawn: n, scale: show.numbers.bottleScale, total: show.numbers.bottles });
    if (value !== shown) {
      shown = value;
      onCount(value);
    }
    const now = phaseAt(t, tl);
    if (now !== phase) {
      phase = now;
      onPhase(now);
    }
  }

  // The pile slides away (to the inline end), pushed by a wave of water.
  function sweep(share) {
    const way = rtl ? -1 : 1;
    const moved = share * share * W * 1.15;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1 - share * 0.6;
    g.drawImage(pileCanvas, way * moved * dpr, 0);
    g.globalAlpha = 1;
    const back = rtl ? W - moved : moved; // the pile's trailing edge
    const width = W * 0.22;
    const from = back - way * width;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wave = g.createLinearGradient(from, 0, back, 0);
    wave.addColorStop(0, 'rgba(147, 213, 248, 0)');
    wave.addColorStop(0.7, 'rgba(10, 129, 203, 0.45)');
    wave.addColorStop(1, 'rgba(232, 246, 254, 0.9)');
    g.fillStyle = wave;
    g.fillRect(Math.min(from, back), 0, width, ground);
  }

  // The before/after picture (reduced motion): the whole heap, an arrow,
  // and the jugs. Drawn once, no movement.
  function drawCompare() {
    clear();
    for (let i = 0; i < pile.count; i += 1) {
      bottlePose(pile, i, Infinity, tl, pose);
      stamp(g, pile.offset + pose.x, pose.y, pose.angle);
    }
    drawJugs(Infinity);
    // The arrow, between the heap and the jugs, pointing at the jugs.
    const way = rtl ? -1 : 1;
    const cx = rtl ? W * 0.41 : W * 0.59;
    const cy = ground * 0.72;
    const size = Math.min(W * 0.035, 30);
    g.setTransform(dpr * way, 0, 0, dpr, cx * dpr, cy * dpr);
    g.fillStyle = INK.waterDeep;
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-size, -size * 0.35);
    g.lineTo(0, -size * 0.35);
    g.lineTo(0, -size);
    g.lineTo(size * 1.1, 0);
    g.lineTo(0, size);
    g.lineTo(0, size * 0.35);
    g.lineTo(-size, size * 0.35);
    g.closePath();
    g.stroke();
    g.fill();
  }

  // --- running -----------------------------------------------------------------------
  function frame(now) {
    raf = 0;
    if (!canvas.isConnected) {
      stop();
      return;
    }
    if (!show) return;
    if (!W && !measure()) {
      raf = requestAnimationFrame(frame); // not on screen yet: try again
      return;
    }
    if (show.t0 === null) show.t0 = now;
    const t = (now - show.t0) / 1000;
    drawAt(Math.min(t, tl.end));
    if (t < tl.end) raf = requestAnimationFrame(frame);
  }

  function redraw() {
    if (!g) return;
    if (!show) clear();
    else if (show.reduced) drawCompare();
    else if (show.t0 !== null && !raf) drawAt(tl.end); // finished: the jugs
  }

  // Starts the show (again). numbers = avalancheNumbers(...).
  function play(numbers, { reduced = false } = {}) {
    stop();
    show = { numbers, reduced, t0: null };
    tl = timeline(numbers.bottlesDrawn, numbers.jugsDrawn);
    shown = -1;
    phase = 'idle';
    W = 0;
    if (reduced) {
      if (measure()) drawCompare();
      onCount(numbers.bottles);
      onPhase('done');
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  // Redraw when the picture changes size (phone turned, window resized).
  if ('ResizeObserver' in window) {
    const watcher = new ResizeObserver(() => {
      if (!canvas.isConnected) {
        stop();
        watcher.disconnect();
        return;
      }
      if (measure()) redraw();
    });
    watcher.observe(canvas);
  }

  return { canvas, play, stop };
}

// --- the drawings (the same shapes as src/ui/art.js) ----------------------------------

function makePaths(c) {
  const water = c.createLinearGradient(0, 0, 100, 0);
  water.addColorStop(0, INK.waterDeep);
  water.addColorStop(0.5, INK.water);
  water.addColorStop(1, INK.waterLight);
  const shade = c.createLinearGradient(0, 0, 100, 0);
  shade.addColorStop(0, 'rgba(2, 28, 48, 0.34)');
  shade.addColorStop(0.3, 'rgba(2, 28, 48, 0)');
  shade.addColorStop(0.78, 'rgba(255, 255, 255, 0)');
  shade.addColorStop(1, 'rgba(255, 255, 255, 0.45)');
  return {
    bottle: new Path2D(BOTTLE.body),
    bottleShine: new Path2D('M10.5 5H13v4c0 3 4 4 4 8v29c0 2-2 4-4 4h-2.5z'),
    jug: new Path2D(JUG.body),
    water,
    shade,
  };
}

// The small bottle with its pink label, in its 20 x 50 box.
function drawBottle(c, p) {
  c.fillStyle = INK.bottle;
  c.fill(p.bottle);
  c.strokeStyle = INK.bottleLine;
  c.lineWidth = 1.3;
  c.stroke(p.bottle);
  c.globalAlpha = 0.75;
  c.fillStyle = '#c8e3f1';
  c.fill(p.bottleShine);
  c.globalAlpha = 1;
  c.fillStyle = INK.plastic;
  c.fillRect(3.4, 24, 13.2, 10);
  c.fillStyle = '#ffb3d1';
  c.fillRect(3.4, 27.7, 13.2, 1.6);
  c.fillStyle = INK.plasticInk;
  c.beginPath();
  if (c.roundRect) c.roundRect(6.3, 0, 7.4, 5.6, 1.4);
  else c.rect(6.3, 0, 7.4, 5.6);
  c.fill();
  c.strokeStyle = '#fff';
  c.lineWidth = 1.7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(6.2, 17.5);
  c.lineTo(6.2, 23);
  c.moveTo(6.2, 36);
  c.lineTo(6.2, 44);
  c.stroke();
}

// One big see-through jug, `level` full (0 to 1), with its shadow on the sand.
function drawJugAt(c, p, spot, y, level, dpr, ground) {
  const k = spot.w / JUG.width;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = 'rgba(107, 42, 12, 0.22)';
  c.beginPath();
  c.ellipse(spot.x + spot.w * 0.55, ground + 2, spot.w * 0.62, Math.max(3, spot.w * 0.08), 0, 0, Math.PI * 2);
  c.fill();

  c.setTransform(dpr * k, 0, 0, dpr * k, spot.x * dpr, y * dpr);
  c.globalAlpha = 0.82;
  c.fillStyle = '#eaf6fd';
  c.fill(p.jug);
  c.globalAlpha = 1;
  if (level > 0) {
    const surface = JUG.fullY + (1 - Math.min(1, level)) * (JUG.height - JUG.fullY);
    c.save();
    c.clip(p.jug);
    c.fillStyle = p.water;
    c.fillRect(-5, surface, 110, JUG.height - surface + 5);
    c.fillStyle = INK.waterLight;
    c.beginPath();
    c.ellipse(50, surface, 46, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = p.shade;
  c.fill(p.jug);
  c.lineCap = 'round';
  const line = (d, colour, width, alpha) => {
    c.globalAlpha = alpha;
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.beginPath();
    for (const [x1, y1, x2, y2] of d) {
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
    }
    c.stroke();
  };
  for (const ribY of [84, 124, 164]) {
    c.globalAlpha = 0.3;
    c.strokeStyle = INK.waterDeep;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(7, ribY);
    c.quadraticCurveTo(50, ribY + 10, 93, ribY);
    c.stroke();
  }
  line([[81, 64, 81, 172]], '#fff', 6, 0.7);
  line([[22, 62, 39, 50]], '#fff', 5, 0.45);
  c.globalAlpha = 1;
  c.strokeStyle = INK.waterDeep;
  c.lineWidth = 3.5;
  c.stroke(p.jug);
  c.fillStyle = INK.waterDeep;
  c.fillRect(35, 1, 30, 17);
  c.fillStyle = '#04466f';
  c.fillRect(31, 13, 38, 7);
}

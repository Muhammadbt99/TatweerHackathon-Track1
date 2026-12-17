// The self-running demo: plays the real app (in example mode) inside a
// phone, scene after scene, with big words next to it. For a stall or a
// projector, with nobody touching it. Visitors may press Pause, Back, Next
// or the language button.
//
// Rules:
// - The app always opens with ?demo=1 (appUrl in scenes.js), so it never
//   reads or writes this device's storage and never sends anything.
// - The demo only presses the buttons in SAFE_TARGETS (scenes.js). The
//   phone itself can't be touched (demo.css), so nobody can press Send,
//   Share or Print there.
// - Every step is careful: if something is missing, the step is skipped
//   and the demo carries on.
// - Timers only (no requestAnimationFrame). The demo stops while the page is
//   hidden and goes on when it is shown again.
// - After the last scene the app is opened again, so the example data
//   starts fresh, and the loop goes round again.

import { h, svg, fill } from '../src/ui/dom.js';
import { qrSvg } from '../src/ui/qr.js';
import { shareAddress } from '../src/ui/address.js';
import { SCENES, DEFAULT_SECONDS, SAFE_TARGETS, appUrl, firstNumber } from './scenes.js';
import { DEMO_LANGUAGES, say, sceneText } from './captions.js';

// The size the app is drawn at inside the phone (CSS pixels). The phone is
// then made bigger or smaller to fit the screen.
const DEVICE = { width: 400, height: 820, frame: 11 };
const TICK_MS = 250;
const READY_WAIT_MS = 8000;

const $ = (id) => document.getElementById(id);
const lessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

const params = new URLSearchParams(location.search);
let lang = DEMO_LANGUAGES[params.get('lang')] ? params.get('lang') : 'en';
let index = 0;
let run = 0; // goes up each time a scene starts; older steps see it and stop
let elapsed = 0; // milliseconds this scene has been shown
let loading = false; // the app is opening: the clock waits
let userPaused = false;
let hidden = document.hidden;
let frame = $('app-frame');
let frameLang = null; // the language the app in the phone was opened in
let lastControl = null; // the demo button that last had the keyboard focus

const isStopped = () => userPaused || hidden;
const sceneMs = () => (SCENES[index].seconds ?? DEFAULT_SECONDS) * 1000;
const word = (key, vars) => say(lang, key, vars) ?? '';

// --- the app inside the phone ------------------------------------------------------

// Waits `ms`, but not while the demo is paused. False if a newer scene started.
async function hold(ms, myRun) {
  let left = ms;
  while (left > 0) {
    await sleep(100);
    if (myRun !== run) return false;
    if (!isStopped()) left -= 100;
  }
  return true;
}

// The app's page, once it has started (app.js sets data-ready), else null.
// Only ever the app in example mode: anything else is never touched.
function appDocument() {
  try {
    const doc = frame.contentDocument;
    const exampleMode = new URLSearchParams(doc?.location.search).get('demo') === '1';
    if (exampleMode && doc.documentElement.dataset.ready === '1') return doc;
  } catch {
    // not ready, or not reachable: try again later
  }
  return null;
}

async function waitForApp(myRun) {
  for (let waited = 0; waited < READY_WAIT_MS; waited += 100) {
    const doc = appDocument();
    if (doc) return doc;
    await sleep(100);
    if (myRun !== run) return null;
  }
  return null;
}

function newFrame(url) {
  const next = h('iframe', {
    id: 'app-frame',
    class: 'app-frame',
    title: word('ui.frameTitle'),
    tabindex: '-1',
    src: url,
  });
  frame.replaceWith(next);
  frame = next;
  frameLang = lang;
}

// Shows one screen of the app. `fresh`: open the app again from the start
// (new example data, or a new language). Returns the app's page or null.
async function openApp(hash, fresh, myRun) {
  const url = new URL(appUrl(lang, hash), location.href).href;
  if (fresh || frameLang !== lang || !appDocument()) {
    newFrame(url);
  } else {
    try {
      const win = frame.contentWindow;
      // A full address: a bare "#camp" would be read from THIS page's
      // address and open the demo inside itself. replace: no new step in
      // the browser's history for each scene.
      const next = new URL(win.location.href);
      next.hash = hash;
      if (win.location.hash !== next.hash) win.location.replace(next.href);
    } catch {
      newFrame(url);
    }
  }
  const doc = await waitForApp(myRun);
  if (!doc) return null;
  quietBuzz(doc);
  await sleep(350); // let the screen draw
  keepFocus();
  return myRun === run ? appDocument() : null;
}

// A tap on Camp makes phones buzz a little. The demo's taps are not a
// person's, so the browser refuses and writes an error each time: no buzz
// for the app inside the demo (the app itself is unchanged).
function quietBuzz(doc) {
  try {
    Object.defineProperty(doc.defaultView.navigator, 'vibrate', { value: undefined, configurable: true });
  } catch {
    // not possible here: the buzz is refused as before, nothing breaks
  }
}

// The app moves the focus to each new screen's title. On this page the
// focus should stay on the demo's own buttons.
function keepFocus() {
  if (document.activeElement !== frame) return;
  if (lastControl?.isConnected) lastControl.focus({ preventScroll: true });
  else frame.blur();
}

// Scrolls the app to the top, or to show one part of the screen. A short
// glide made of timer steps (the browser's own "smooth" scrolling can stall
// in a frame that is not drawn often); one jump with less motion.
async function scrollApp(doc, to, myRun) {
  const win = doc.defaultView;
  let goal = 0;
  if (to !== 'top') {
    const target = doc.querySelector(to);
    if (!target) return;
    goal = target.getBoundingClientRect().top + win.scrollY - win.innerHeight * 0.15;
  }
  goal = Math.max(0, Math.min(goal, doc.documentElement.scrollHeight - win.innerHeight));
  const from = win.scrollY;
  const steps = lessMotion() || Math.abs(goal - from) < 4 ? 1 : 14;
  for (let i = 1; i <= steps; i += 1) {
    if (myRun !== run) return;
    const eased = 1 - (1 - i / steps) ** 3;
    win.scrollTo(0, Math.round(from + (goal - from) * eased));
    if (i < steps) await sleep(40);
  }
}

// Presses a button in the app, but only one from the safe list.
function press(doc, selector) {
  if (!SAFE_TARGETS.includes(selector)) return;
  doc.querySelector(selector)?.click();
}

async function runSteps(scene, myRun) {
  for (const step of scene.steps ?? []) {
    const doc = appDocument();
    if (!doc || myRun !== run) return;
    try {
      if (step.do === 'scroll') await scrollApp(doc, step.to, myRun);
      if (step.do === 'wait' && !(await hold(step.ms ?? 500, myRun))) return;
      if (step.do === 'tick') {
        const box = doc.querySelector(step.target);
        if (box && !box.checked) press(doc, step.target);
      }
      if (step.do === 'tap') {
        for (let i = 0; i < (step.times ?? 1); i += 1) {
          if (i > 0 && !(await hold(step.gap ?? 700, myRun))) return;
          const page = appDocument();
          if (!page) return;
          press(page, step.target);
          showWords(scene, readNumbers(scene));
        }
      }
    } catch (err) {
      console.warn(`Demo step skipped (${scene.id})`, err);
    }
    if (myRun === run) showWords(scene, readNumbers(scene));
  }
}

// The numbers the words need, read from the app's screen right now.
function readNumbers(scene) {
  const doc = appDocument();
  const vars = {};
  if (!doc) return vars;
  for (const [name, { from, as }] of Object.entries(scene.read ?? {})) {
    try {
      if (as === 'count') {
        const n = doc.querySelectorAll(from).length;
        if (n > 0) vars[name] = String(n);
        continue;
      }
      const node = doc.querySelector(from);
      if (!node) continue;
      if (as === 'value') vars[name] = firstNumber(node.value);
      else if (as === 'number') vars[name] = firstNumber(node.textContent);
      else vars[name] = node.textContent.trim();
    } catch {
      // leave it out: the plain words are shown instead
    }
  }
  return vars;
}

// --- the words next to the phone --------------------------------------------------------

// waiting: the scene's numbers are not read yet. Its plain words hold the
// place, unseen, so the sentence doesn't change in front of people.
function showWords(scene, vars, { waiting = false } = {}) {
  $('scene-title').textContent = word(`scene.${scene.id}.title`);
  const text = $('scene-text');
  text.textContent = sceneText(lang, scene.id, vars);
  text.classList.toggle('is-waiting', waiting && Object.keys(scene.read ?? {}).length > 0);
}

function showStep() {
  $('step').textContent = word('ui.step', { n: index + 1, total: SCENES.length });
  $('paused').hidden = !userPaused;
  [...$('ticks').children].forEach((tick, i) => {
    tick.classList.toggle('is-done', i < index);
    tick.classList.toggle('is-now', i === index);
    // Every bar gets its own width, so a step skipped with Next shows full.
    const pct = i < index ? 100 : i > index ? 0 : Math.min(100, (100 * elapsed) / sceneMs());
    tick.firstChild.style.inlineSize = `${pct}%`;
  });
}

// Starts the soft fade-in of the words (only looks; off with less motion).
function freshWords() {
  const body = $('story-body');
  body.classList.remove('is-new');
  if (lessMotion()) return;
  void body.offsetWidth;
  body.classList.add('is-new');
}

const PLAY = ['M8 5.5v13l10.5-6.5z'];
const PAUSE = ['M8 5.5v13', 'M16 5.5v13'];
const shape = (paths) => svg('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
  paths.map((d) => svg('path', { d })));
const ARROW = ['M5 12h14', 'M13 6l6 6-6 6'];

function showPauseButton() {
  const button = $('demo-pause');
  fill(button, shape(userPaused ? PLAY : PAUSE), h('span', {}, word(userPaused ? 'ui.play' : 'ui.pause')));
  button.setAttribute('aria-pressed', String(userPaused));
}

// Everything that changes with the language, except the scene's own words.
function showPage() {
  const info = DEMO_LANGUAGES[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = info.dir;
  document.title = word('ui.pageTitle');
  $('heading').textContent = word('ui.heading');
  $('ticks').setAttribute('aria-label', word('ui.progress'));
  $('paused').textContent = word('ui.paused');
  $('example').textContent = word('ui.example');
  $('try-title').textContent = word('ui.try');
  frame.title = word('ui.frameTitle');
  fill($('demo-back'), shape(ARROW), h('span', {}, word('ui.back')));
  fill($('demo-next'), h('span', {}, word('ui.next')), shape(ARROW));
  showPauseButton();

  const other = lang === 'ar' ? 'en' : 'ar';
  const langButton = $('demo-lang');
  langButton.lang = other;
  fill(langButton, h('span', {}, DEMO_LANGUAGES[other].name));

  // The QR code: the real app (never example mode), in the language on screen.
  // shareAddress gives the public address when this page runs on a laptop.
  const app = new URL(shareAddress(new URL('../', location.href).href));
  app.search = lang === 'ar' ? '?lang=ar' : '';
  app.hash = '';
  fill($('qr'), qrSvg(app.href, { size: 132, label: word('ui.qrLabel') }));
  $('address-host').textContent = app.host;
  $('address-path').textContent = app.pathname.replace(/\/$/, '');
}

// --- moving between scenes --------------------------------------------------------------

async function showScene(i, { fresh = false } = {}) {
  const myRun = ++run;
  index = (i + SCENES.length) % SCENES.length;
  elapsed = 0;
  const scene = SCENES[index];
  document.querySelector('.stage').dataset.scene = scene.id;
  showWords(scene, {}, { waiting: true });
  showStep();
  freshWords();

  loading = true;
  const doc = await openApp(scene.hash, fresh, myRun);
  if (myRun !== run) return;
  loading = false;
  showWords(scene, readNumbers(scene));
  if (!doc) return; // the app did not start: the plain words show, the clock goes on
  await runSteps(scene, myRun);
}

function next() {
  // After the last scene: open the app again, so the example data is fresh.
  if (index === SCENES.length - 1) showScene(0, { fresh: true });
  else showScene(index + 1);
}

function back() {
  showScene(index - 1);
}

function togglePause() {
  userPaused = !userPaused;
  showPauseButton();
  showStep();
}

function switchLanguage() {
  lang = lang === 'ar' ? 'en' : 'ar';
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  showPage();
  showScene(index, { fresh: true });
}

// One clock for the whole page.
setInterval(() => {
  if (isStopped() || loading) return;
  elapsed += TICK_MS;
  showStep();
  if (elapsed >= sceneMs()) next();
}, TICK_MS);

document.addEventListener('visibilitychange', () => {
  hidden = document.hidden;
});

// --- the phone's size --------------------------------------------------------------------

const wide = window.matchMedia('(min-width: 700px)');

function fitPhone() {
  const box = $('device-box');
  if (!wide.matches) {
    box.style.removeProperty('--s');
    return;
  }
  const cell = $('device-cell');
  const outerW = DEVICE.width + 2 * DEVICE.frame;
  const outerH = DEVICE.height + 2 * DEVICE.frame;
  const scale = Math.min(cell.clientHeight / outerH, (window.innerWidth * 0.44) / outerW, 1.3);
  box.style.setProperty('--s', String(Math.max(0.3, Math.round(scale * 1000) / 1000)));
}

// --- start -------------------------------------------------------------------------------

function start() {
  const root = document.documentElement.style;
  root.setProperty('--device-w', `${DEVICE.width}px`);
  root.setProperty('--device-h', `${DEVICE.height}px`);
  root.setProperty('--device-frame', `${DEVICE.frame}px`);

  fill($('ticks'), SCENES.map(() => h('li', {}, h('span', {}))));
  showPage();

  for (const id of ['demo-back', 'demo-pause', 'demo-next', 'demo-lang']) {
    $(id).addEventListener('focus', (event) => { lastControl = event.currentTarget; });
  }
  $('demo-back').addEventListener('click', back);
  $('demo-next').addEventListener('click', next);
  $('demo-pause').addEventListener('click', togglePause);
  $('demo-lang').addEventListener('click', switchLanguage);

  // Keys for a laptop at the stall: K or P pauses, the arrow keys move
  // (mirrored in Arabic, where "next" is on the left).
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const forward = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    const backward = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forward) next();
    else if (event.key === backward) back();
    else if (event.key === 'k' || event.key === 'p') togglePause();
    else return;
    event.preventDefault();
  });

  new ResizeObserver(fitPhone).observe($('device-cell'));
  wide.addEventListener('change', fitPhone);
  fitPhone();

  showScene(0, { fresh: true });
}

start();

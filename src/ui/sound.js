// Small sound effects, made in code with the Web Audio API: no sound files to
// download, so they work offline and keep the app small. Every sound is short
// and quiet. A family can turn them off in the menu (saved on this phone).
//
//   tap      any button: a soft wooden click
//   tick     a tick box: a light two-note "tink"
//   pour     +1 jug fill: water drops falling into a cup
//   pop      +1 small bottle: a cap twisting off, with a little fizz
//   undo     the undo buttons: two soft falling notes
//   success  a trip finished: a small marimba run with a soft echo
//   done     every "Before you drive home" item ticked: a short chime
//   camera   a photo saved: a camera shutter
//   oops     a form with a mistake: two low, soft notes
//
// Everything goes through one quiet master volume and a gentle limiter, so
// no sound is ever loud or harsh, even when several play at once.

let keys = null;
let audio = null;
let master = null;
let echo = null;
let noise = null;

// keys: the app's key store, to remember the on/off choice.
export function setupSound(keyStore) {
  keys = keyStore;
}

export const soundOn = () => keys?.get('sound', true) !== false;

export function setSoundOn(on) {
  keys?.set('sound', Boolean(on));
  if (on) play('tick');
}

// The shared parts, made once: master volume -> limiter -> speaker, a soft
// echo for the happy sounds, and one second of white noise to filter.
function setup() {
  const limiter = audio.createDynamicsCompressor();
  limiter.threshold.value = -18;
  limiter.knee.value = 12;
  limiter.ratio.value = 6;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  master = audio.createGain();
  master.gain.value = 0.9;
  master.connect(limiter).connect(audio.destination);

  // Echo: a short delay that repeats quieter and darker each time.
  const delay = audio.createDelay(1);
  delay.delayTime.value = 0.16;
  const feedback = audio.createGain();
  feedback.gain.value = 0.28;
  const dark = audio.createBiquadFilter();
  dark.type = 'lowpass';
  dark.frequency.value = 2400;
  echo = audio.createGain();
  echo.gain.value = 0.35;
  echo.connect(delay);
  delay.connect(dark).connect(feedback).connect(delay);
  dark.connect(master);

  noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
}

// A volume shape: quick rise, then fade out over `length` seconds.
function envelope(at, volume, length, attack = 0.004) {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(master);
  return gain;
}

// One tone that slides from `from` Hz to `to` Hz and fades out.
// withEcho sends a little of it to the echo too.
function tone(at, { from, to = from, length = 0.1, volume = 0.1, wave = 'sine', attack, withEcho = false }) {
  const osc = audio.createOscillator();
  osc.type = wave;
  osc.frequency.setValueAtTime(from, at);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.8);
  const gain = envelope(at, volume, length, attack);
  osc.connect(gain);
  if (withEcho) gain.connect(echo);
  osc.start(at);
  osc.stop(at + length + 0.03);
}

// A burst of filtered noise: clicks, fizz, shutters, splashes.
function hiss(at, { length = 0.05, volume = 0.1, type = 'bandpass', freq = 2000, q = 1, attack = 0.002 }) {
  const src = audio.createBufferSource();
  src.buffer = noise;
  const filter = audio.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  src.connect(filter).connect(envelope(at, volume, length, attack));
  src.start(at, Math.random() * 0.5);
  src.stop(at + length + 0.03);
}

// A soft mallet note (marimba-like): the note plus a quieter high partial
// that dies away faster.
function mallet(at, freq, { volume = 0.1, length = 0.35, withEcho = true } = {}) {
  tone(at, { from: freq, length, volume, attack: 0.003, withEcho });
  tone(at, { from: freq * 4, length: length * 0.25, volume: volume * 0.25, attack: 0.002, withEcho });
}

// A water drop: a short tone that bends quickly upwards (that rising "plip"
// is what makes it sound like water).
function drop(at, base, volume = 0.1) {
  tone(at, { from: base, to: base * 2.4, length: 0.06, volume, attack: 0.003 });
}

const SOUNDS = {
  tap: (at) => {
    hiss(at, { length: 0.025, volume: 0.09, freq: 1800, q: 3 });
    tone(at, { from: 700, to: 520, length: 0.035, volume: 0.05, wave: 'triangle' });
  },
  tick: (at) => {
    tone(at, { from: 1320, length: 0.06, volume: 0.05, wave: 'triangle' });
    tone(at + 0.045, { from: 1760, length: 0.09, volume: 0.05, wave: 'triangle' });
  },
  pour: (at) => {
    hiss(at, { length: 0.32, volume: 0.035, type: 'lowpass', freq: 900, q: 0.7, attack: 0.04 });
    [[0, 520], [0.07, 640], [0.15, 470], [0.22, 590]].forEach(([d, f]) => drop(at + d, f, 0.08));
  },
  pop: (at) => {
    hiss(at, { length: 0.02, volume: 0.12, type: 'highpass', freq: 1400, q: 0.7 });
    tone(at, { from: 340, to: 120, length: 0.08, volume: 0.12 });
    hiss(at + 0.02, { length: 0.22, volume: 0.03, type: 'highpass', freq: 5000, q: 0.5, attack: 0.01 });
  },
  undo: (at) => {
    tone(at, { from: 660, length: 0.08, volume: 0.05, wave: 'triangle' });
    tone(at + 0.07, { from: 494, length: 0.12, volume: 0.05, wave: 'triangle' });
  },
  success: (at) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => mallet(at + i * 0.09, f, { volume: 0.09, length: i === 3 ? 0.7 : 0.35 }));
  },
  done: (at) => {
    mallet(at, 783.99, { volume: 0.08, length: 0.4 });
    mallet(at + 0.11, 1174.66, { volume: 0.08, length: 0.6 });
  },
  camera: (at) => {
    hiss(at, { length: 0.03, volume: 0.11, freq: 3200, q: 1.2 });
    tone(at, { from: 180, to: 110, length: 0.04, volume: 0.05 });
    hiss(at + 0.07, { length: 0.04, volume: 0.08, freq: 2400, q: 1.2 });
  },
  oops: (at) => {
    tone(at, { from: 311, length: 0.14, volume: 0.07, attack: 0.01 });
    tone(at + 0.13, { from: 233, length: 0.2, volume: 0.07, attack: 0.01 });
  },
};

export const SOUND_NAMES = Object.keys(SOUNDS);

// Plays a sound by name. Never throws: sound is only a nice extra.
export function play(name) {
  try {
    if (!soundOn() || !SOUNDS[name]) return;
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!audio) {
      audio = new Audio();
      setup();
    }
    if (audio.state === 'suspended') audio.resume();
    SOUNDS[name](audio.currentTime + 0.01);
  } catch { /* no sound on this phone: fine */ }
}

// One listener for the whole app: a sound for every button and tick box,
// so no screen has to remember. Buttons that play their own sound (the
// counters) carry data-sound="own".
export function listenForTaps(root) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest?.('button');
    if (!button || button.disabled || button.dataset.sound === 'own') return;
    play('tap');
  });
  root.addEventListener('change', (event) => {
    if (event.target.matches?.('input[type="checkbox"], input[type="radio"]')) play('tick');
  });
}

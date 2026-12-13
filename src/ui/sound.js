// Small sound effects, made in code with the Web Audio API: no sound files to
// download, so they work offline and keep the app small. Every sound is short
// and quiet. A family can turn them off in the menu (saved on this phone).
//
//   tap      any button
//   tick     a tick box
//   pour     +1 jug fill: three falling water drops
//   pop      +1 small bottle: one soft pop
//   undo     the undo buttons
//   success  a trip finished: three rising notes
//   oops     a form with a mistake: two low notes

let keys = null;
let audio = null;

// keys: the app's key store, to remember the on/off choice.
export function setupSound(keyStore) {
  keys = keyStore;
}

export const soundOn = () => keys?.get('sound', true) !== false;

export function setSoundOn(on) {
  keys?.set('sound', Boolean(on));
  if (on) play('tick');
}

// One note: a tone that starts at `from` Hz, slides to `to` Hz and fades out.
function note(at, { from, to = from, length = 0.08, volume = 0.12, wave = 'sine' }) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

const SOUNDS = {
  tap: (at) => note(at, { from: 520, to: 420, length: 0.05, volume: 0.06, wave: 'triangle' }),
  tick: (at) => note(at, { from: 880, to: 1320, length: 0.07, volume: 0.07, wave: 'triangle' }),
  pour: (at) => [0, 0.07, 0.14].forEach((d, i) => note(at + d, { from: 900 - i * 140, to: 500 - i * 80, length: 0.09, volume: 0.1 })),
  pop: (at) => note(at, { from: 260, to: 720, length: 0.07, volume: 0.13 }),
  undo: (at) => note(at, { from: 600, to: 300, length: 0.09, volume: 0.07, wave: 'triangle' }),
  success: (at) => [523, 659, 784].forEach((f, i) => note(at + i * 0.11, { from: f, length: 0.22, volume: 0.1, wave: 'triangle' })),
  oops: (at) => [330, 247].forEach((f, i) => note(at + i * 0.12, { from: f, length: 0.14, volume: 0.08, wave: 'triangle' })),
};

// Plays a sound by name. Never throws: sound is only a nice extra.
export function play(name) {
  try {
    if (!soundOn() || !SOUNDS[name]) return;
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    audio ??= new Audio();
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

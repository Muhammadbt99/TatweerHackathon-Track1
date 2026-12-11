// The self-running demo (demo/index.html): the list of scenes it plays.
// No page in this file (no `document`), so the tests can check it.
//
// Each scene:
//   id       its name; its words are 'scene.<id>.*' in captions.js
//   hash     the app screen it shows (the part after "#")
//   seconds  how long it stays
//   steps    what the demo does in the app, in order (see STEP_KINDS)
//   read     numbers to copy from the app's screen into the words, so the
//            words always say what the app really shows:
//            { name: { from: 'css selector', as: 'number' | 'text' | 'value' | 'count' } }
//
// Safety: the app always runs with ?demo=1 (example data, never saved or
// sent), and the demo only presses the buttons in SAFE_TARGETS. Nothing
// that sends, shares, prints, copies or opens a sheet is ever pressed.

export const DEFAULT_SECONDS = 8;

export const STEP_KINDS = ['tap', 'tick', 'scroll', 'wait'];

// The only things the demo may press in the app.
export const SAFE_TARGETS = [
  '#t-jug-add',
  '#t-bottle-add',
  '#station-add-jug',
  '#station-add-cup',
  '#av-show',
  'input[name="report-area"][value="liwa"]',
  '#report-kind-waterBottles',
  '#report-kind-bags',
  'input[name="report-amount"][value="bag"]',
];

export const SCENES = [
  {
    id: 'nature',
    hash: 'nature',
    seconds: 9,
    steps: [{ do: 'scroll', to: 'top' }],
  },
  {
    id: 'plan',
    hash: 'plan',
    seconds: 9,
    steps: [{ do: 'scroll', to: 'top' }],
    read: {
      people: { from: '#p-people', as: 'value' },
      days: { from: '#p-days', as: 'value' },
      jugs: { from: '.sky .giant', as: 'number' },
      litres: { from: '.sky .answer-words span', as: 'number' },
      bottles: { from: '.fact.is-plastic strong', as: 'number' },
    },
  },
  {
    id: 'weather',
    hash: 'plan',
    seconds: 9,
    steps: [{ do: 'wait', ms: 600 }, { do: 'scroll', to: '#weather-box' }],
    read: { places: { from: '#weather-town option', as: 'count' } },
  },
  {
    id: 'camp',
    hash: 'camp',
    seconds: 9,
    steps: [
      { do: 'scroll', to: 'top' },
      { do: 'wait', ms: 1200 },
      { do: 'tap', target: '#t-jug-add', times: 3, gap: 900 },
      { do: 'wait', ms: 600 },
      { do: 'tap', target: '#t-bottle-add', times: 1 },
    ],
    read: {
      fills: { from: '#t-jug', as: 'number' },
      opened: { from: '#t-bottle', as: 'number' },
    },
  },
  {
    id: 'report',
    hash: 'report',
    seconds: 9,
    steps: [
      { do: 'scroll', to: 'top' },
      { do: 'wait', ms: 1200 },
      { do: 'scroll', to: 'input[name="report-area"]' },
      { do: 'tick', target: 'input[name="report-area"][value="liwa"]' },
      { do: 'wait', ms: 700 },
      { do: 'tick', target: '#report-kind-waterBottles' },
      { do: 'tick', target: '#report-kind-bags' },
      { do: 'wait', ms: 700 },
      { do: 'tick', target: 'input[name="report-amount"][value="bag"]' },
      { do: 'wait', ms: 500 },
      { do: 'scroll', to: '.report-preview' },
    ],
  },
  {
    id: 'result',
    hash: 'result',
    seconds: 8,
    steps: [{ do: 'scroll', to: 'top' }],
    read: { pct: { from: '.sky .giant', as: 'text' } },
  },
  {
    id: 'plastic',
    hash: 'result',
    seconds: 8,
    steps: [{ do: 'wait', ms: 500 }, { do: 'scroll', to: '#plastic-saved' }],
    read: { fewer: { from: '.panel .facts .fact strong', as: 'number' } },
  },
  {
    id: 'station',
    hash: 'station',
    seconds: 9,
    steps: [
      { do: 'scroll', to: 'top' },
      { do: 'wait', ms: 1000 },
      { do: 'scroll', to: '#station-board' },
      { do: 'tap', target: '#station-add-jug', times: 2, gap: 1100 },
      { do: 'wait', ms: 500 },
      { do: 'tap', target: '#station-add-cup', times: 3, gap: 500 },
    ],
    read: {
      jugs: { from: '#station-jugs', as: 'number' },
      litres: { from: '#station-litres', as: 'number' },
      bottles: { from: '#station-bottles', as: 'number' },
    },
  },
  {
    id: 'avalanche',
    hash: 'avalanche',
    // The show itself takes about 7 seconds (src/features/avalanche/motion.js),
    // then people need a moment to see the jugs that replace the pile.
    seconds: 12,
    steps: [{ do: 'scroll', to: 'top' }, { do: 'wait', ms: 800 }, { do: 'tap', target: '#av-show', times: 1 }],
  },
  {
    id: 'board',
    hash: 'board',
    seconds: 8,
    steps: [{ do: 'scroll', to: 'top' }],
  },
  {
    id: 'try',
    hash: 'plan',
    seconds: 8,
    steps: [{ do: 'scroll', to: 'top' }],
  },
];

// The app's address, from the demo page (demo/index.html is one folder
// down). It always opens in example mode: ?demo=1 is never left out.
export function appUrl(lang, hash) {
  const query = new URLSearchParams({ demo: '1', lang: lang === 'ar' ? 'ar' : 'en' });
  return `../?${query}#${hash}`;
}

// Reads the first number in a text, like "70.4" in "70.4 litres of water".
// The app writes 0-9 digits in both languages.
export function firstNumber(text) {
  const m = /\d[\d,]*(?:\.\d+)?/.exec(String(text ?? ''));
  return m ? m[0] : null;
}

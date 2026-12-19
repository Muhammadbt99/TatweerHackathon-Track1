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
// that sends, shares, prints or copies is ever pressed. The one sheet it
// opens is "Before you drive home": only tick boxes, kept in memory in
// example mode, and it closes by itself when the next scene starts.

export const DEFAULT_SECONDS = 8;

export const STEP_KINDS = ['tap', 'tick', 'scroll', 'wait'];

// The only things the demo may press in the app.
export const SAFE_TARGETS = [
  '#pack-jugs',
  '#pack-pump',
  '#pack-cups',
  '#t-jug-add',
  '#t-bottle-add',
  '#why-far',
  '#leave-open',
  '#leave-rubbish',
  '#leave-food',
  '#leave-fire',
  '#leave-buried',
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
    id: 'pack',
    hash: 'pack',
    seconds: 9,
    steps: [
      { do: 'scroll', to: 'top' },
      { do: 'wait', ms: 1200 },
      { do: 'tick', target: '#pack-jugs' },
      { do: 'wait', ms: 700 },
      { do: 'tick', target: '#pack-pump' },
      { do: 'wait', ms: 700 },
      { do: 'tick', target: '#pack-cups' },
    ],
  },
  {
    id: 'camp',
    hash: 'camp',
    seconds: 12,
    steps: [
      { do: 'scroll', to: 'top' },
      { do: 'wait', ms: 1200 },
      { do: 'tap', target: '#t-jug-add', times: 3, gap: 900 },
      { do: 'wait', ms: 600 },
      { do: 'tap', target: '#t-bottle-add', times: 1 },
      { do: 'wait', ms: 2600 },
      { do: 'tap', target: '#why-far', times: 1 },
    ],
    read: {
      fills: { from: '#t-jug', as: 'number' },
      opened: { from: '#t-bottle', as: 'number' },
    },
  },
  {
    id: 'leave',
    hash: 'camp',
    seconds: 12,
    steps: [
      { do: 'scroll', to: '#leave-open' },
      { do: 'wait', ms: 1000 },
      { do: 'tap', target: '#leave-open', times: 1 },
      { do: 'wait', ms: 1500 },
      { do: 'tick', target: '#leave-rubbish' },
      { do: 'wait', ms: 1200 },
      { do: 'tick', target: '#leave-food' },
      { do: 'wait', ms: 700 },
      { do: 'tick', target: '#leave-fire' },
      { do: 'wait', ms: 700 },
      { do: 'tick', target: '#leave-buried' },
    ],
  },
  {
    id: 'emergency',
    hash: 'emergency',
    seconds: 8,
    steps: [{ do: 'scroll', to: 'top' }],
  },
  {
    id: 'result',
    hash: 'result',
    seconds: 12,
    steps: [{ do: 'scroll', to: 'top' }, { do: 'wait', ms: 3000 }, { do: 'scroll', to: '#leave-result' }, { do: 'wait', ms: 2500 }, { do: 'scroll', to: '#why-result' }],
    read: { pct: { from: '.sky .giant', as: 'text' } },
  },
  {
    id: 'kits',
    hash: 'kits',
    seconds: 9,
    steps: [{ do: 'scroll', to: 'top' }, { do: 'wait', ms: 2000 }, { do: 'scroll', to: '#kit-K-01' }],
  },
  {
    id: 'starter',
    hash: 'starter',
    seconds: 10,
    steps: [{ do: 'scroll', to: 'top' }, { do: 'wait', ms: 3000 }, { do: 'scroll', to: '.starter-steps' }],
    read: {
      families: { from: '#starter-families', as: 'value' },
      kits: { from: '#starter-answer .giant', as: 'number' },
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

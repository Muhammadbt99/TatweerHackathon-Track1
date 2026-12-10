// Simple line icons, drawn as inline SVG (no icon fonts, no emoji, no files
// to download). Each one is a 24 x 24 drawing made of strokes.
// Icons are decoration: the text next to them always says the same thing,
// so screen readers skip them (aria-hidden).

import { svg } from './dom.js';

// A circle written as a path, so every icon is just a list of "d" strings.
const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  drop: ['M12 3c-3.5 4.6-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.4-6-11z'],
  jug: ['M10 2.5h4v2.5h-4z', 'M10 5v1.3c0 1.1-4 1.7-4 4.2V19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8.5c0-2.5-4-3.1-4-4.2V5', 'M6 14.5h12'],
  bottle: ['M10.5 2.5h3v2h-3z', 'M10.5 4.5V6c0 .9-2.5 1.5-2.5 3.6V20a1.5 1.5 0 0 0 1.5 1.5h5A1.5 1.5 0 0 0 16 20V9.6C16 7.5 13.5 6.9 13.5 6V4.5', 'M8 12.5h8', 'M8 16h8'],
  tent: ['M2.5 20.5h19', 'M12 4 3.8 20.5', 'M12 4l8.2 16.5', 'M12 11.5l-3 9', 'M12 11.5l3 9'],
  sun: [circle(12, 12, 4), 'M12 2.5v2', 'M12 19.5v2', 'M2.5 12h2', 'M19.5 12h2', 'M5.3 5.3l1.4 1.4', 'M17.3 17.3l1.4 1.4', 'M5.3 18.7l1.4-1.4', 'M17.3 6.7l1.4-1.4'],
  hot: ['M9.5 14.2V5a2.5 2.5 0 0 1 5 0v9.2a4.5 4.5 0 1 1-5 0z', 'M12 9v8', 'M18 4.5c1 .9 1 2.1 0 3s-1 2.1 0 3', 'M21 4.5c1 .9 1 2.1 0 3s-1 2.1 0 3'],
  pot: ['M4 10.5h16v5.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 16z', 'M2 10.5h20', 'M9 7c0-1.2 1.2-1.3 1.2-2.5', 'M13.8 7c0-1.2 1.2-1.3 1.2-2.5'],
  wash: ['M3 13.5h18a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z', 'M12 3c-1.5 2-2.5 3.3-2.5 4.6a2.5 2.5 0 0 0 5 0C14.5 6.3 13.5 5 12 3z'],
  extra: ['M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z', 'M16 11h1.5a2.5 2.5 0 0 1 0 5H16', 'M8 3.5c-.8 1 .8 2 0 3', 'M12 3.5c-.8 1 .8 2 0 3'],
  people: [circle(9, 8, 3), 'M3.5 20a5.5 5.5 0 0 1 11 0', circle(17, 9, 2.5), 'M15.8 14.2A4.5 4.5 0 0 1 21 18.6'],
  calendar: ['M4 6h16v14H4z', 'M4 10.5h16', 'M8.5 3.5v4', 'M15.5 3.5v4'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  cross: ['M6.5 6.5l11 11', 'M17.5 6.5l-11 11'],
  question: [circle(12, 12, 9), 'M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.2.9-1.2 1.7v.6', 'M12 17.2v.1'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  back: ['M19 12H5', 'M11 6l-6 6 6 6'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  book: ['M5 4.5h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z', 'M5 17.5a3 3 0 0 1 3-3h11'],
  lock: ['M6 11h12v10H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  phone: ['M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5z', 'M11 18.5h2'],
  share: ['M12 3v12', 'M7.5 7.5 12 3l4.5 4.5', 'M5 12.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.5'],
  copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  info: [circle(12, 12, 9), 'M12 11v6', 'M12 7.6v.1'],
  warn: ['M12 3.5l9.5 16.5h-19z', 'M12 10v4.5', 'M12 17.4v.1'],
  globe: [circle(12, 12, 9), 'M3 12h18', 'M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z'],
  trash: ['M4 7h16', 'M9.5 7V4.5h5V7', 'M6.5 7l1 13.5h9l1-13.5'],
  count: ['M4 5h16v14H4z', 'M8 9v6', 'M11 9v6', 'M14 9v6', 'M17 8.5 7 15.5'],
  dots: ['M5.5 12h.01', 'M12 12h.01', 'M18.5 12h.01'],
  undo: ['M8 5 3.5 9.5 8 14', 'M4 9.5h10a5.5 5.5 0 0 1 0 11h-4'],
  coin: [circle(12, 12, 9), 'M12 7v10', 'M14.8 9.3c-.6-.9-1.6-1.2-2.8-1.2-3.5 0-3.5 3.7 0 3.9s3.5 3.9 0 3.9c-1.3 0-2.3-.4-2.9-1.4'],
  sunrise: ['M2.5 18.5h19', 'M6.5 18.5a5.5 5.5 0 0 1 11 0', 'M12 3.5v5', 'M9.8 5.7 12 3.5l2.2 2.2', 'M4.5 10.5l1.6 1.6', 'M19.5 10.5l-1.6 1.6'],
  down: ['M6 9.5l6 6 6-6'],
  save: ['M12 3.5v11', 'M7.5 10.5 12 15l4.5-4.5', 'M5 19.5h14'],
  picture: ['M3.5 4.5h17v15h-17z', circle(15.8, 9.5, 1.8), 'M3.5 16c3-2.6 6-3.4 9-2s5.5 1 8-.8'],
  chart: ['M4 4v16h16', 'M8 16v-5', 'M12 16V8', 'M16 16v-3'],
};

// Icon names that point "forward": they flip in right-to-left languages.
const FLIPS = new Set(['arrow', 'back', 'undo']);
// The Arabic question mark is a mirror image (؟), so this one turns too,
// but only in Arabic (see base.css).
const FLIPS_IN_ARABIC = new Set(['question']);

export const ICON_NAMES = Object.keys(PATHS);

export function icon(name, { className = '' } = {}) {
  const paths = PATHS[name] ?? PATHS.info;
  return svg('svg', {
    class: ['icon', FLIPS.has(name) && 'flip-rtl', FLIPS_IN_ARABIC.has(name) && 'flip-ar', className],
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
    focusable: 'false',
  }, paths.map((d) => svg('path', { d })));
}

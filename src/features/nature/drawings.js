// Small line drawings for the "What we protect" cards, made by the team:
// a few strokes each on a 48 x 48 grid, in the text colour. No pictures
// from the web. Like the icons, they are decoration (aria-hidden): the card
// title next to each one says what it is.

import { svg } from '../../ui/dom.js';

const DRAWINGS = {
  camel: [
    'M8 30c0-6 4-11 10-11 2-5 8-5 10 0 2 0 4 2 5 5l2-11h5l1 2-3 1-2 12c-1 2-2 2-4 2H8z',
    'M11 30v12', 'M16 30v12', 'M27 30v12', 'M31 30v12',
  ],
  oryx: [
    'M8 24c0-3 2-5 5-5h16c2 0 4 2 4 5v5H11c-2 0-3-2-3-5z',
    'M31 19l4-7', 'M35 12h4l3 3-2 1h-4', 'M36 12l-6-10', 'M38 12l-6-10', 'M8 22l-2 5',
    'M11 29v13', 'M15 29v13', 'M27 29v13', 'M31 29v13',
  ],
  tree: [
    'M8 22c0-7 7-12 16-12s16 5 16 12c0 4-4 6-8 6H16c-4 0-8-2-8-6z',
    'M24 43V25', 'M24 32l-6-5', 'M24 30l6-4', 'M6 43h36',
  ],
  turtle: [
    'M11 29c0-8 6-13 13-13s13 5 13 13z', 'M9 29h30', 'M18 29l3-8h6l3 8',
    'M37 25c1-3 6-3 7 0s-3 4-6 3', 'M14 29l-4 6', 'M33 29l4 6',
  ],
  dugong: [
    'M5 25c0-5 6-8 13-8h11c4 0 7 3 10 6l5-5v16l-5-5c-3 3-6 5-10 5H18C11 34 5 30 5 25z',
    'M15 31l-3 6', 'M10 23h.01',
  ],
  rubbish: [
    'M9 19h16l2 23H7z', 'M13 19c0-5 8-5 8 0',
    'M34 13h4v4c2 1 3 2 3 4v21H31V21c0-2 1-3 3-4z', 'M31 28h10',
  ],
};

export const DRAWING_NAMES = Object.keys(DRAWINGS);

export function drawing(name, className = 'nature-drawing') {
  return svg('svg', { viewBox: '0 0 48 48', class: className, 'aria-hidden': 'true', focusable: 'false' },
    (DRAWINGS[name] ?? []).map((d) => svg('path', { d })));
}

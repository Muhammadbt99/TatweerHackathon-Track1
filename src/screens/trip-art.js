// Drawings for the Last trip, On the trip and After screens.
// Like src/ui/art.js: SVG shapes only, and every colour comes from the CSS
// colour names in base.css, so they switch to night colours by themselves.
// Their colour classes are at the end of trip.css.
//
// They are decoration: the words next to them always say the same thing,
// so screen readers skip them (aria-hidden). Each one has its own id
// prefix, so two drawings on one page never mix up their parts.

import { svg } from '../ui/dom.js';
import { bottle, jugDefs, JUG } from '../ui/art.js';

// The small bottle's outline in its 20 x 50 box (the same shape as art.js).
const BOTTLE_BODY = 'M7 5h6v4c0 3 4 4 4 8v29c0 2-2 4-4 4H7c-2 0-4-2-4-4V17c0-4 4-5 4-8z';

// The water drop from the icons, used as a sign on bottle labels.
const DROP = 'M12 3c-3.5 4.6-6 8-6 11a6 6 0 0 0 12 0c0-3-2.5-6.4-6-11z';

function picture(className, viewBox, ...children) {
  return svg('svg', {
    class: ['trip-art', className],
    viewBox,
    'aria-hidden': 'true',
    focusable: 'false',
  }, ...children);
}

// --- On the trip: a small water bottle, just opened ---------------------------
// The cap has popped off; there is still water inside, and a water drop on
// the pink label says "this is a WATER bottle".
export function openedBottle() {
  const id = 'tripart-bottle';
  return picture('art-opened-bottle', '0 0 100 112',
    svg('defs', {}, svg('clipPath', { id: `${id}-inside` }, svg('path', { d: BOTTLE_BODY }))),
    svg('ellipse', { class: 'art-shadow', cx: '48', cy: '105', rx: '24', ry: '4' }),
    // The bottle, twice the size of the one in art.js.
    svg('g', { transform: 'translate(28 5) scale(2)' },
      svg('path', { class: 'bottle-body', d: BOTTLE_BODY }),
      svg('g', { 'clip-path': `url(#${id}-inside)` },
        svg('rect', { class: 'art-bottle-water', x: '0', y: '19', width: '20', height: '33' }),
        svg('rect', { class: 'art-bottle-surface', x: '0', y: '19', width: '20', height: '1.2' })),
      svg('rect', { class: 'bottle-label', x: '3.6', y: '25', width: '12.8', height: '8' }),
      svg('path', { class: 'art-label-drop', d: DROP, transform: 'translate(6.4 25.6) scale(0.3)' }),
      svg('path', { class: 'bottle-shine', d: 'M6.4 18v24' }),
      svg('rect', { class: 'art-neck-ring', x: '6.4', y: '7.2', width: '7.2', height: '1.8', rx: '0.8' })),
    // The cap, flying up and away to the side.
    svg('g', { transform: 'translate(70 4) rotate(28)' },
      svg('rect', { class: 'bottle-cap', x: '0', y: '0', width: '14', height: '11', rx: '2.4' }),
      svg('path', { class: 'art-cap-ridges', d: 'M3.5 2.5v6M7 2.5v6M10.5 2.5v6' })),
    // Little "pop!" lines between the neck and the cap.
    svg('path', { class: 'art-pop', d: 'M57 12l6-4M60 20l7-1M51 7l1-5' }));
}

// --- On the trip: a big jug pouring into a cup --------------------------------
// The jug from art.js, tipped over (rotated 120 degrees) so its open neck
// points down at a cup. A stream of water runs from the neck into the cup.
export function jugPour() {
  const id = 'tripart-jug';
  // Move the jug's middle (50, 100) to the origin, tip it, shrink it, then
  // put it in the top left of the picture. Its neck ends up near (70, 51).
  const tipped = `translate(44 36) scale(0.36) rotate(120) translate(${-JUG.width / 2} ${-JUG.height / 2})`;
  const cup = 'M61 80h30l-3.6 26H64.6z';
  return picture('art-jug-pour', '0 0 112 112',
    svg('defs', {}, jugDefs(id), svg('clipPath', { id: `${id}-cup` }, svg('path', { d: cup }))),
    svg('ellipse', { class: 'art-shadow', cx: '76', cy: '107', rx: '19', ry: '3.5' }),
    // The stream: a wide water line with a bright line inside it.
    svg('path', { class: 'art-stream', d: 'M70 52C73 56 75 63 75.5 92' }),
    svg('path', { class: 'art-stream-light', d: 'M70.6 53.5C72.8 57 74 63 74.4 90' }),
    svg('g', { transform: tipped },
      svg('path', { d: JUG.body, fill: `url(#${id}-jugfill)` }),
      svg('path', { class: 'jug-rib', d: JUG.ribs }),
      svg('path', { class: 'jug-rib-light', d: JUG.ribsLight }),
      svg('path', { class: 'jug-shine', d: JUG.shine }),
      // The open neck (the cap is off while pouring).
      svg('rect', { class: 'art-jug-neck', x: '38', y: '14', width: '24', height: '6', rx: '2' })),
    // The cup, half full, with the water's surface.
    svg('path', { class: 'art-cup', d: cup }),
    svg('g', { 'clip-path': `url(#${id}-cup)` },
      svg('rect', { class: 'art-cup-water', x: '58', y: '91', width: '36', height: '16' }),
      svg('rect', { class: 'art-cup-surface', x: '58', y: '91', width: '36', height: '2.4' })),
    svg('path', { class: 'art-cup-rim', d: 'M61 80h30' }),
    // Two drops jumping out where the stream hits the water.
    svg('circle', { class: 'art-splash', cx: '69', cy: '76', r: '1.6' }),
    svg('circle', { class: 'art-splash', cx: '82.5', cy: '74.5', r: '1.3' }));
}

// --- Last trip: an old photo of the camp, with a heap of bottles --------------
// A tilted photo stuck on with tape: the dunes at golden hour, the tent and
// the pile of small bottles the family threw away last time.
export function lastTripPhoto() {
  const id = 'tripart-photo';
  const photo = { x: 24, y: 20, width: 122, height: 98 };
  // Tent from the welcome scene, made small and moved next to the dune.
  const tent = 'translate(38 78) scale(0.3) translate(-440 -170)';
  // The heap: [x, y, tilt] of the middle of each bottle (bottom row first).
  const heap = [[97, 95, -12], [108, 97, 6], [119, 96, 20], [130, 103, 80], [102, 85, 28], [114, 85, -18]];
  return picture('art-last-trip', '0 0 170 160',
    svg('defs', {},
      svg('linearGradient', { id: `${id}-sky`, x1: '0', x2: '0', y1: '0', y2: '1' },
        svg('stop', { offset: '0', class: 'stop-sky' }),
        svg('stop', { offset: '0.8', class: 'stop-sky-low' })),
      svg('clipPath', { id: `${id}-clip` }, svg('rect', photo))),
    svg('g', { transform: 'rotate(-5 85 80)' },
      svg('rect', { class: 'art-photo-shadow', x: '17', y: '15', width: '142', height: '140', rx: '4' }),
      svg('rect', { class: 'art-photo-frame', x: '14', y: '10', width: '142', height: '140', rx: '4' }),
      svg('g', { 'clip-path': `url(#${id}-clip)` },
        svg('rect', { ...photo, fill: `url(#${id}-sky)` }),
        svg('circle', { class: 'sun', cx: '118', cy: '62', r: '10' }),
        svg('path', { class: 'far1', d: 'M24 84C48 74 76 80 98 78S132 70 146 74V118H24Z' }),
        svg('path', { class: 'dune', d: 'M24 100C56 92 98 92 146 97V118H24Z' }),
        svg('path', { class: 'dune-crest', d: 'M24 100C56 92 98 92 146 97' }),
        svg('g', { transform: tent },
          svg('path', { class: 'tent-roof', d: 'M486 178 546 170 604 238 532 245Z' }),
          svg('path', { class: 'tent-front', d: 'M486 178 440 245H532Z' }),
          svg('path', { class: 'tent-door', d: 'M486 205 467 245H505Z' })),
        heap.map(([x, y, tilt]) => svg('g', { transform: `translate(${x} ${y}) rotate(${tilt}) scale(0.5) translate(-10 -25)` }, bottle()))),
      // A "handwritten" line on the white strip under the photo.
      svg('path', { class: 'art-caption', d: 'M40 136c5-5 9 3 14-1s9 4 14 0 9 4 14 0 9 4 14 0' })),
    // A piece of tape holding the photo.
    svg('rect', { class: 'art-tape', x: '68', y: '3', width: '34', height: '14', rx: '1.5', transform: 'rotate(6 85 10)' }));
}

// --- After the trip: the empties lined up next to the rubbish bag ------------
// A tied bag, five small bottles standing in a row to be counted, and tally
// marks (four lines and one across), the way people count by hand.
export function countingBottles() {
  const row = [84, 108, 132, 156, 180];
  return picture('art-counting', '0 0 260 100',
    svg('ellipse', { class: 'art-shadow', cx: '130', cy: '92', rx: '124', ry: '5' }),
    // The rubbish bag: a round body and the two tied ends on top.
    svg('path', { class: 'art-bag', d: 'M27 30C8 42 6 72 13 86Q41 96 69 86C76 72 74 42 55 30Z' }),
    svg('path', { class: 'art-bag', d: 'M33 31c-7-9-1-15 8-8 9-7 15-1 8 8z' }),
    svg('path', { class: 'art-bag-fold', d: 'M30 44c-6 10-7 22-4 34M50 40c3 12 3 26 0 40' }),
    row.map((x) => svg('g', { transform: `translate(${x} 34) scale(1.1)` }, bottle())),
    svg('path', { class: 'art-tally', d: 'M220 42v38M229 42v38M238 42v38M247 42v38M213 72l41-24' }));
}

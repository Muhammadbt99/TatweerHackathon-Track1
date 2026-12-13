// THE SCENE: one campsite behind the whole app.
//
// It is three drawings of the same place, stacked: morning (Plan), night
// (Camp) and sunrise (Result). Moving to another tab cross-fades them, so
// the day seems to pass. Only opacity and transform ever change, which is
// cheap for a phone.
//
// The screens tell it what to show: setPlan() fills the jugs and adds the
// family, setCamp() scatters opened bottles, setResult() shows the bottles
// the family kept out of the desert.

import { h, svg, r1 } from '../ui/dom.js';
import { jug, jugDefs, bottle, bottleOutline, BOTTLE, JUG } from '../ui/art.js';
import { LAND, TIMES, land } from './land.js';
import { person, familySpots, seated, SEATS } from './people.js';
import { tent, fire, jugLevels, jugSpots, bottleCounts, bottleSpots } from './camp.js';
import { animals, nearAnimals } from './animals.js';

const TENT = { x: 706, y: 524 };
const MAX_NIGHT_BOTTLES = 24;

// The whole drawing of one time of day. `things` is where its moving parts go.
// The land (with the far animals in it), the oryx in front of the palms,
// the tent, then the things in front (the family, the jugs).
export function painting(time, ...things) {
  return svg('svg', {
    viewBox: `0 0 ${LAND.width} ${LAND.height}`,
    preserveAspectRatio: 'xMidYMin slice',
    focusable: 'false',
  }, land(time, time === 'night' ? null : animals(time)), time !== 'night' && nearAnimals(), tent(time, TENT.x, TENT.y), things);
}

// A bottle lying on the sand, with its shadow. `outline` = one that was
// avoided: first the bottle, then only its dashed outline.
export function lyingBottle({ x, y, turn, scale }, { outline = false, className = '' } = {}) {
  const place = `translate(${x} ${y}) rotate(${turn}) scale(${scale}) translate(${-BOTTLE.width / 2} ${-BOTTLE.height / 2})`;
  return svg('g', { class: className },
    svg('ellipse', { cx: x, cy: r1(y + 11 * scale), rx: r1(26 * scale), ry: r1(4.5 * scale), fill: '#5c2108', 'fill-opacity': outline ? 0.1 : 0.32 }),
    svg('g', { transform: place }, outline && bottleOutline(), svg('g', { class: 'bottle-solid' }, bottle())));
}

export function createScene() {
  const jugLayer = svg('g');
  const family = svg('g');
  const morning = painting('morning', svg('defs', {}, jugDefs('scenejug')), family, jugLayer);
  const seats = svg('g');
  const nightBottles = svg('g');
  const night = painting('night', fire(), seats, nightBottles);
  const resultBottles = svg('g');
  const sunrise = painting('sunrise', resultBottles);

  const layers = { morning, night, sunrise };
  const root = h('div', { class: 'scene', 'aria-hidden': 'true', dir: 'ltr' },
    Object.entries(layers).map(([time, drawing]) => h('div', { class: `painting painting-${time}`, 'data-time': time }, drawing)));

  // --- which time of day is showing --------------------------------------------
  function show(time, view) {
    document.documentElement.dataset.time = time;
    document.documentElement.dataset.view = view;
    for (const layer of root.children) layer.classList.toggle('is-on', layer.dataset.time === time);
    // The phone's own bar at the top matches the sky.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TIMES[time].sky[0][1]);
  }

  // --- morning: the jugs and the family --------------------------------------------
  let jugs = [];
  function setPlan(plan, result) {
    const spots = familySpots(plan?.people ?? 0);
    const old = family.children.length;
    if (spots.length !== old) {
      const people = spots.map((spot, i) => person(i, spot));
      // Only new people pop up.
      for (const node of people.slice(0, old)) node.querySelector('.pops').classList.remove('pops');
      family.replaceChildren(...people.reverse()); // the back rows are drawn first
    }

    const levels = result ? jugLevels(result) : [0];
    if (levels.length !== jugs.length) {
      const before = jugs.length;
      const levelsBefore = jugs.map((j) => j.level);
      const places = jugSpots(levels.length);
      jugs = places.map((spot, i) => {
        const scale = spot.width / JUG.width;
        const one = jug('scenejug', { x: spot.x, y: spot.y, scale, level: levelsBefore[i] ?? 0 });
        const shadow = svg('path', { d: `M${r1(spot.x + spot.width)} ${r1(spot.y + spot.width * 2 - 4)}q${r1(-spot.width * 1.2)} 12 ${r1(-spot.width * 2)} ${r1(spot.width * 0.22)}q${r1(spot.width * 0.7)} -${r1(spot.width * 0.04)} ${r1(spot.width * 2)} -${r1(spot.width * 0.16)}z`, fill: '#6b2a0c', 'fill-opacity': 0.28 });
        const node = svg('g', {}, shadow, svg('g', { class: i >= before && 'pops', style: { '--i': String(Math.max(0, Math.min(12, i - before))) } }, one.group));
        return { node, setLevel: one.setLevel, level: levelsBefore[i] ?? 0 };
      });
      jugLayer.replaceChildren(...jugs.map((j) => j.node));
      // Make the browser notice the old levels, so the water slides to the new ones.
      jugLayer.getBoundingClientRect();
    }
    jugs.forEach((j, i) => {
      j.level = levels[i];
      j.setLevel(levels[i]);
    });
  }

  // --- night: the family round the fire, and the bottles they opened ----------------
  function setCamp({ people, bottles }) {
    // Only redrawn when the number changes, so a bottle tap doesn't jolt them.
    const sitting = Math.max(1, Math.min(SEATS.length, people));
    if (seats.children.length !== sitting) seats.replaceChildren(...SEATS.slice(0, sitting).map((seat, i) => seated(i, seat)));
    const spots = bottleSpots(MAX_NIGHT_BOTTLES, { top: 604, bottom: 664, seed: 5 });
    // Spread them out: every fifth place first, then the gaps.
    const order = spots.map((_, i) => (i * 5 + 2) % spots.length);
    nightBottles.replaceChildren(...order.slice(0, Math.min(MAX_NIGHT_BOTTLES, bottles)).map((i) => lyingBottle(spots[i])));
  }
  // One more bottle drops onto the sand (or one is taken away by Undo).
  function setCampBottles({ people, bottles }) {
    const had = nightBottles.children.length;
    setCamp({ people, bottles });
    if (bottles > had && nightBottles.lastElementChild) nightBottles.lastElementChild.classList.add('drops');
  }

  // --- sunrise: the bottles of the old habit; the avoided ones fade away -------------
  function setResult({ expected, now }) {
    const { kept, avoided } = bottleCounts({ expected, now });
    const spots = bottleSpots(kept + avoided);
    // The bottles that stay are spread evenly among the ones that go.
    const stays = (i) => Math.floor(((i + 1) * kept) / (kept + avoided)) > Math.floor((i * kept) / (kept + avoided));
    resultBottles.replaceChildren(...spots.map((spot, i) => lyingBottle(spot, stays(i)
      ? {}
      : { outline: true, className: 'fades' })));
    [...resultBottles.children].forEach((node, i) => node.style.setProperty('--i', String(i % 20)));
    resultBottles.classList.remove('is-clean');
    resultBottles.getBoundingClientRect();
    resultBottles.classList.add('is-clean'); // starts the fading (scene.css)
  }

  return { root, show, setPlan, setCamp, setCampBottles, setResult };
}

// The animals in the scene (src/scene/animals.js) stay behind the camp:
// they are drawn inside the land, before the palms, front dunes and tent,
// and the camels' walk starts past the tent so they never cross its roof.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('the animals are drawn in the land, before the palms and the tent', () => {
  const land = read('src/scene/land.js');
  const far = land.indexOf('    far,');
  assert.ok(far > 0, 'land() never draws the far things');
  assert.ok(far < land.indexOf('palm(c, 1294'), 'the animals must come before the palms');
  assert.ok(far < land.indexOf('url(#${id}-front)'), 'the animals must come before the front dunes');
  const scene = read('src/scene/scene.js');
  assert.match(scene, /land\(time, [^)]*animals\(time\)\), [^,]*nearAnimals\(\), tent\(/, 'the land with the far animals, then the oryx, then the tent');
  assert.doesNotMatch(scene, /painting\([^)]*animals\(/, 'animals passed as front things would cover the camp');
});

test('the camels walk the dune tops past the tent, never behind it', () => {
  const css = read('src/scene/scene.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = /@keyframes walk\s*\{([\s\S]*?)\n\}/.exec(css);
  assert.ok(walk, '@keyframes walk is missing');
  const xs = [...walk[1].matchAll(/translate\((\d+)px,\s*(\d+)px\)/g)].map(([, x]) => Number(x));
  assert.ok(xs.length >= 10, 'the walk should follow the dune tops in many steps');
  // The tent's canvas spans x 640 to 980 in the land's box (measured in the browser on 13 Dec 2026).
  for (const x of xs) assert.ok(x >= 1000, `a step at x ${x} is behind the tent`);
  // With reduced motion the camels stand still, so where they stand must also be past the tent.
  const animals = read('src/scene/animals.js');
  for (const [, x] of animals.matchAll(/class: 'walks', transform: 'translate\((\d+) /g)) assert.ok(Number(x) >= 1000);
});

test('the oryx stands in front of the palms and grazes a shrub, not the sand', () => {
  const animals = read('src/scene/animals.js');
  const near = /export function nearAnimals[\s\S]*?oryx\(\{ x: (\d+), y: (\d+)/.exec(animals);
  assert.ok(near, 'the oryx is not in nearAnimals');
  const land = read('src/scene/land.js');
  const palmFeet = [...land.matchAll(/palm\(c, \d+, (\d+),/g)].map(([, y]) => Number(y));
  assert.ok(palmFeet.length > 0);
  for (const y of palmFeet) assert.ok(Number(near[2]) > y, 'the oryx stands nearer than every palm, so it is drawn in front');
  assert.match(animals, /desert shrub/);
});

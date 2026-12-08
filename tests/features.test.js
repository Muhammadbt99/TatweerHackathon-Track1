// Checks on the feature registry: it loads, every registered feature has
// the right shape, and a broken feature can't break the core app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FEATURES } from '../src/features/registry.js';
import example from '../src/features/example/index.js';
import { featureProblems, loadFeatures, renderWidgets, runAfterTrip } from '../src/ui/features.js';
import { CORE_SCREENS } from '../src/screens/index.js';
import { t } from '../src/strings.js';

const root = new URL('../', import.meta.url);
const coreScreenIds = CORE_SCREENS.map((screen) => screen.id);

test('the registry loads and every registered feature is valid', () => {
  assert.ok(Array.isArray(FEATURES));
  const ids = new Set();
  for (const feature of FEATURES) {
    assert.deepEqual(featureProblems(feature, { takenScreenIds: coreScreenIds }), [], `feature ${feature.id}`);
    assert.ok(existsSync(new URL(`src/features/${feature.id}/index.js`, root)), `feature ${feature.id} must live in src/features/${feature.id}/`);
    assert.ok(!ids.has(feature.id), `feature ${feature.id} is registered twice`);
    ids.add(feature.id);
  }
  assert.deepEqual(loadFeatures(FEATURES, { coreScreenIds }).problems, []);
});

test('the registry keeps one slot per feature, with a line between slots (easy git merges)', () => {
  const text = readFileSync(new URL('src/features/registry.js', root), 'utf8');
  const list = /export const FEATURES = \[([\s\S]*?)\];/.exec(text)[1];
  const lines = list.split('\n').map((line) => line.trim()).filter(Boolean);
  for (let i = 1; i < lines.length; i += 1) {
    const both = [lines[i - 1], lines[i]];
    assert.ok(both.includes('// ---'), `slots must be separated by "// ---": ${both.join(' | ')}`);
  }
});

test('the core screens have unique ids and the hashes stay the same', () => {
  assert.deepEqual(coreScreenIds, ['welcome', 'plan', 'before', 'trip', 'after', 'results', 'sources']);
  for (const screen of CORE_SCREENS) {
    assert.equal(typeof screen.render, 'function');
    assert.notEqual(t(screen.titleKey), screen.titleKey, `${screen.id} needs a title`);
  }
});

test('the example feature is valid, uses every slot, and is not switched on', () => {
  assert.deepEqual(featureProblems(example, { takenScreenIds: coreScreenIds }), []);
  assert.ok(!FEATURES.includes(example), 'the example must stay out of the registry');
  const loaded = loadFeatures([example], { coreScreenIds });
  assert.deepEqual(loaded.problems, []);
  assert.deepEqual(loaded.ids, ['example']);
  assert.equal(loaded.planWidgets.length, 1);
  assert.equal(loaded.tripWidgets.length, 1);
  assert.equal(loaded.resultsWidgets.length, 1);
  assert.equal(loaded.screens.length, 1);
  assert.equal(loaded.afterTrip.length, 1);
  assert.equal(loaded.sources.length, 1);
  assert.equal(loaded.styles.length, 1);
  assert.match(loaded.styles[0], /example\.css$/);
  // Its words were added.
  assert.notEqual(t('example.title'), 'example.title');
});

test('the example feature counts finished trips in its own storage box', () => {
  const saved = new Map();
  const ctx = { featureStorage: (id) => ({ get: (fallback) => saved.get(id) ?? fallback, set: (v) => saved.set(id, v) }) };
  example.onTripFinished(ctx);
  example.onTripFinished(ctx);
  assert.equal(saved.get('example'), 2);
});

test('a broken feature is skipped and explained, and good features still load', () => {
  const good = { id: 'good', strings: { en: { 'good.title': 'Good' } }, sources: [] };
  const broken = [
    { id: 'Bad Id' },
    { id: 'words', strings: { en: { 'plan.title': 'Not mine' } } },
    { id: 'clash', screens: [{ id: 'plan', titleKey: 'clash.title', render: () => [] }] },
    { id: 'nowidget', planWidgets: [{ id: 'x' }] },
    { id: 'badsource', sources: [{ labelKey: 'badsource.l', valueKey: 'badsource.v', source: 'X', url: 'http://x.org', checked: '8 Dec', basis: 'guess' }] },
    { id: 'badhook', onTripFinished: 'yes' },
    null,
  ];
  const loaded = loadFeatures([...broken, good], { coreScreenIds });
  assert.deepEqual(loaded.ids, ['good']);
  assert.ok(loaded.problems.length >= broken.length);
  assert.ok(loaded.problems.some((p) => p.includes('plan.title')));
  assert.ok(loaded.problems.some((p) => p.includes('"plan" is already used') || p.includes('screen "plan"')));
  assert.ok(loaded.problems.some((p) => p.includes('https://')));
});

test('a feature widget or hook that crashes does not stop the others', () => {
  const widgets = [
    { featureId: 'a', id: 'boom', render: () => { throw new Error('boom'); } },
    { featureId: 'b', id: 'nothing', render: () => null },
  ];
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.equal(renderWidgets(widgets, {}), null);
    const ran = [];
    runAfterTrip([
      { featureId: 'a', run: () => { throw new Error('boom'); } },
      { featureId: 'b', run: () => ran.push('b') },
    ], {});
    assert.deepEqual(ran, ['b']);
  } finally {
    console.error = quiet;
  }
});

// Checks on the feature list and the screens: they load, have the right
// shape, and a broken feature can't break the core app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FEATURES } from '../src/features/registry.js';
import { featureProblems, loadFeatures, renderWidgets } from '../src/ui/features.js';
import { SCREENS } from '../src/screens/index.js';
import { SCREEN_IDS } from '../src/ui/routes.js';
import { t } from '../src/strings.js';

const root = new URL('../', import.meta.url);

test('the registry loads and every registered feature is valid', () => {
  const ids = new Set();
  for (const feature of FEATURES) {
    assert.deepEqual(featureProblems(feature), [], `feature ${feature.id}`);
    assert.ok(existsSync(new URL(`src/features/${feature.id}/index.js`, root)), `feature ${feature.id} must live in src/features/${feature.id}/`);
    assert.ok(!ids.has(feature.id), `feature ${feature.id} is registered twice`);
    ids.add(feature.id);
  }
  assert.deepEqual(loadFeatures(FEATURES).problems, []);
});

test('every screen the links can open exists, with a title and a time of day', () => {
  assert.deepEqual(SCREENS.map((screen) => screen.id), SCREEN_IDS);
  for (const screen of SCREENS) {
    assert.equal(typeof screen.render, 'function');
    assert.ok(['morning', 'night', 'sunrise'].includes(screen.time), screen.id);
    assert.notEqual(t(screen.titleKey), screen.titleKey, `${screen.id} needs a title`);
  }
});

test('a broken feature is skipped and explained, and good features still load', () => {
  const good = { id: 'good', strings: { en: { 'good.title': 'Good' } } };
  const broken = [
    { id: 'Bad Id' },
    { id: 'words', strings: { en: { 'plan.title': 'Not mine' } } },
    { id: 'nowidget', resultsWidgets: [{ id: 'x' }] },
    { id: 'badstyles', styles: 'a.css' },
    null,
  ];
  const loaded = loadFeatures([...broken, good]);
  assert.deepEqual(loaded.ids, ['good']);
  assert.ok(loaded.problems.length >= broken.length);
  assert.ok(loaded.problems.some((p) => p.includes('plan.title')));
});

test('a feature widget that crashes does not stop the others', () => {
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.deepEqual(renderWidgets([
      { id: 'boom', render: () => { throw new Error('boom'); } },
      { id: 'nothing', render: () => null },
      { id: 'fine', render: () => 'fine' },
    ], {}), ['fine']);
  } finally {
    console.error = quiet;
  }
});

// The app must show it does more than work out water: plan, then COUNT the
// bottles, then see the result. Five testers saw only a calculator, so these
// checks keep the three steps on the first screen and the Plan screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRIP_STEPS } from '../src/ui/components.js';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('a trip has three steps, in order: plan, count, result', () => {
  assert.deepEqual(TRIP_STEPS, ['plan', 'count', 'result']);
});

test('every step has a long and a short name, in English and Arabic', () => {
  for (const lang of [en, ar]) {
    assert.ok(lang['steps.label']);
    for (const step of TRIP_STEPS) {
      assert.ok(lang[`steps.${step}`], `steps.${step}`);
      assert.ok(lang[`steps.short.${step}`], `steps.short.${step}`);
    }
  }
  assert.match(en['steps.count'], /count/i);
  assert.match(en['steps.count'], /bottles/);
});

test('the first screen and the Plan screen both show the steps', () => {
  assert.match(read('src/screens/start.js'), /tripSteps\(\)/);
  assert.match(read('src/screens/plan.js'), /tripSteps\('plan'\)/);
});

test('the middle tab is called Count, and the Plan button says what comes next', () => {
  assert.equal(en['tab.camp'], 'Count');
  assert.match(en['plan.go'], /count your bottles/);
  assert.match(en['plan.countHint'], /bottles you saved/);
});

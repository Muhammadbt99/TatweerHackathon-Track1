// Checks on the first page and the first-trip answer: the first page opens
// every time the app does, a finished trip fills the next "last trip", and a
// first-time camper gets their own honest sentence instead of a percentage.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTrip, tripResults, lastTripFromApp, latestFinishedTrip } from '../src/trip.js';
import { planWater } from '../src/plan.js';
import { pickScreen } from '../src/ui/routes.js';
import { setLanguage, t } from '../src/strings.js';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';

const plan = { people: 4, days: 2, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };
function trip({ baseline, end = null, bottles = 6 }) {
  const made = createTrip({ code: 'RC-4F7K', plan, planResult: planWater(plan), now: '2026-12-12T08:00:00.000Z' });
  made.baseline = baseline;
  made.counters = { bottlesOpened: bottles, jugFills: 0 };
  made.end = end;
  return made;
}

describe('the first page on every opening', () => {
  const finished = trip({ baseline: null, end: { actualPeople: 4, actualDays: 2, bottlesInRubbish: 6 } });
  test('opening the app shows the first page, even after consent and with a link', () => {
    for (const link of ['', 'plan', 'camp', 'result', 'history']) {
      assert.equal(pickScreen(link, { consent: true, trip: finished, extraIds: ['history'], opening: true }), 'start');
    }
  });
  test('sources and open screens still open straight away', () => {
    assert.equal(pickScreen('sources', { consent: true, trip: finished, opening: true }), 'sources');
    assert.equal(pickScreen('kits', { consent: true, trip: null, extraIds: ['kits'], openIds: ['kits'], opening: true }), 'kits');
  });
  test('after the first page: the link asked for, or the most useful tab', () => {
    assert.equal(pickScreen('plan', { consent: true, trip: finished }), 'plan');
    assert.equal(pickScreen('', { consent: true, trip: finished }), 'result');
    assert.equal(pickScreen('', { consent: true, trip: null }), 'plan');
  });
  test('the demo opens straight on its screen', () => {
    assert.match(readFileSync(new URL('../src/ui/router.js', import.meta.url), 'utf8'), /opening: !ctx\.isDemo/);
  });
});

test('the last trip is filled in from the newest finished trip on the phone, even if the current one was not finished', () => {
  const older = trip({ baseline: null, end: { actualPeople: 3, actualDays: 2, bottlesInRubbish: 5, finishedAt: '2026-11-01T10:00:00.000Z' } });
  const newer = trip({ baseline: null, end: { actualPeople: 6, actualDays: 3, bottlesInRubbish: 9, finishedAt: '2026-12-01T10:00:00.000Z' } });
  const unfinished = trip({ baseline: null });
  assert.equal(latestFinishedTrip(unfinished, [older, newer]).people, 6);
  assert.equal(latestFinishedTrip(unfinished, []), null);
});

describe('lastTripFromApp', () => {
  test('a finished trip fills the next last trip with its counted numbers', () => {
    const done = trip({ baseline: { campRegion: 'liwa' }, end: { actualPeople: 3, actualDays: 2, bottlesInRubbish: 5 } });
    assert.deepEqual(lastTripFromApp(done), { people: 3, days: 2, bottles: 5, sureness: 'counted', campRegion: 'liwa', otherDrinks: null });
  });
  test('no trip, or one not finished: nothing to fill in', () => {
    assert.equal(lastTripFromApp(null), null);
    assert.equal(lastTripFromApp(trip({ baseline: null })), null);
  });
});

describe('a first camping trip', () => {
  const first = { people: null, days: null, bottles: null, sureness: 'first', campRegion: null, otherDrinks: null };
  const end = { actualPeople: 4, actualDays: 2, bottlesInRubbish: 6 };
  for (const [code, words] of [['en', en], ['ar', ar]]) {
    test(`${code}: its own sentence, no percentage, and words for every new key`, () => {
      setLanguage(code);
      const r = tripResults(trip({ baseline: first, end }));
      assert.equal(r.changePct, null);
      assert.equal(r.sentence, t('result.sentenceFirstTrip'));
      for (const key of ['before.add', 'before.addHint', 'before.fromApp', 'result.sentenceFirstTrip', 'sureness.first',
        'start.continue', 'start.lastTrip', 'start.openTrip']) assert.ok(words[key], `${code} ${key}`);
    });
  }
  test('"I don\'t remember" keeps its old sentence', () => {
    setLanguage('en');
    const r = tripResults(trip({ baseline: { ...first, sureness: 'forgot' }, end }));
    assert.equal(r.sentence, t('result.sentenceNoBefore'));
  });
});

test('a new trip skips the last-trip form when a last trip is already known', async () => {
  const { hasLastTrip } = await import('../src/screens/plan.js');
  assert.equal(hasLastTrip({ people: 4, days: 2, bottles: 10, sureness: 'counted' }), true);
  assert.equal(hasLastTrip({ people: null, days: null, bottles: null, sureness: 'first' }), false);
  assert.equal(hasLastTrip({ people: null, days: null, bottles: null, sureness: 'forgot' }), false);
  assert.equal(hasLastTrip(null), false);
  const code = (await import('node:fs')).readFileSync(new URL('../src/screens/plan.js', import.meta.url), 'utf8');
  assert.match(code, /const baseline = known \?\? await askLastTrip\(/, 'the form opens only when nothing is known');
});

test('the Plan tab keeps its numbers before a trip starts, and ignores a broken draft', async () => {
  const { readPlanDraft } = await import('../src/screens/plan.js');
  const plan = { people: 7, days: 3, extraLitresPerPersonDay: 0, guests: 2, cooking: false, washing: true };
  assert.deepEqual(readPlanDraft({ ...plan, weather: 'hot' }), plan, 'the forecast sets the weather, not the draft');
  assert.deepEqual(readPlanDraft({ people: 0, days: 1e9, guests: '3', extraLitresPerPersonDay: 0.5, cooking: 'no' }), {});
  for (const broken of [null, undefined, 'x', 7, []]) assert.deepEqual(readPlanDraft(broken), {});
});

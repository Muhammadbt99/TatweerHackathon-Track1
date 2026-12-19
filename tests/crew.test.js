// Checks on the camp crew: the jobs are saved by trip and never with a name,
// broken saved data is safe, the example has 3 jobs done, and the safety
// words are there in both languages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES } from '../src/features/registry.js';
import { STRINGS, addStrings } from '../src/strings.js';
import { featureProblems } from '../src/ui/features.js';
import crew, { cardLine } from '../src/features/crew/index.js';
import { JOBS, MAX_TRIPS, SAVED_KEY, jobsDone, withJob } from '../src/features/crew/crew.js';

const trip = { code: 'RC-AAAA' };
const demo = { code: 'RC-DEMO', end: '2026-12-06' };
const { en, ar } = crew.strings;

test('registered, valid and in its place on both tabs', () => {
  assert.ok(FEATURES.includes(crew));
  assert.deepEqual(featureProblems(crew), []);
  assert.equal(crew.campWidgets[0].order, -5);
  assert.equal(crew.resultsWidgets[0].order, -14);
});

test('a job is ticked and unticked, for that trip only', () => {
  const one = withJob(null, trip, 'look', true);
  const two = withJob(one, trip, 'jug', true);
  assert.deepEqual(jobsDone(two, trip), ['jug', 'look'], 'in the order of the list');
  assert.deepEqual(jobsDone(withJob(two, trip, 'jug', true), trip), ['jug', 'look'], 'twice is still once');
  assert.deepEqual(jobsDone(withJob(two, trip, 'look', false), trip), ['jug']);
  assert.deepEqual(jobsDone(one, trip), ['look'], 'the old record is not changed');
  assert.deepEqual(jobsDone(two, { code: 'RC-BBBB' }), []);
});

test('only job ids are saved, and nothing without a trip or with an unknown job', () => {
  assert.deepEqual(withJob(null, trip, 'jug', true), { trips: { 'RC-AAAA': ['jug'] } });
  assert.equal(withJob(null, trip, 'Sara', true), null);
  assert.equal(withJob(null, null, 'jug', true), null);
  assert.equal(withJob(null, {}, 'jug', true), null);
});

test('broken saved data is safe', () => {
  for (const bad of [null, undefined, 'x', 7, [], { trips: null }, { trips: [] }, { trips: 'x' }, { trips: { 'RC-AAAA': 'jug' } }, { trips: { 'RC-AAAA': { jug: true } } }]) {
    assert.deepEqual(jobsDone(bad, trip), []);
    assert.deepEqual(jobsDone(withJob(bad, trip, 'jug', true), trip), ['jug']);
  }
  assert.deepEqual(jobsDone({ trips: { 'RC-AAAA': ['jug', 'jug', 'fire', null] } }, trip), ['jug']);
});

test('only the newest trips are kept', () => {
  let saved = null;
  for (let i = 0; i <= MAX_TRIPS; i += 1) {
    saved = withJob(saved, { code: `RC-T${i}` }, 'jug', true);
    if (i === 1) saved = withJob(saved, { code: 'RC-T0' }, 'cups', true); // trip 0 is used again
  }
  const codes = Object.keys(saved.trips);
  assert.equal(codes.length, MAX_TRIPS);
  assert.ok(codes.includes('RC-T0') && !codes.includes('RC-T1'), 'the one not used for longest goes');
});

test('the example trip starts with 3 jobs done, and unticking them stays', () => {
  assert.equal(jobsDone(null, demo).length, 3);
  assert.deepEqual(jobsDone(null, { code: 'RC-DEMO' }), [], 'not before the trip has ended');
  let saved = null;
  for (const job of jobsDone(null, demo)) saved = withJob(saved, demo, job, false);
  assert.deepEqual(jobsDone(saved, demo), []);
});

test('what shows when: no card after a real trip, no result line with nothing done', () => {
  const ctx = (theTrip, saved = null, isDemo = false) => ({ trip: theTrip, isDemo, keys: { get: (key) => (key === SAVED_KEY ? saved : null) } });
  const [card] = crew.campWidgets;
  const [result] = crew.resultsWidgets;
  assert.equal(card.render(ctx(null)), null);
  assert.equal(card.render(ctx({ ...trip, end: '2026-12-06' })), null);
  assert.equal(result.render(ctx(trip)), null);
  assert.equal(result.render(ctx(null)), null);
});

test('the card line: what it is for, then how many jobs are done', () => {
  addStrings('en', en); // the app does this when it starts
  try {
    assert.equal(cardLine([]), en['crew.none']);
    assert.equal(cardLine(['jug', 'cups']), 'Jobs done: 2 of 5');
  } finally {
    for (const key of Object.keys(en)) delete STRINGS.en[key]; // the tests share one app
  }
});

test('every job has a name and one sentence, and the safety words are there', () => {
  for (const words of [en, ar]) {
    for (const job of JOBS) {
      assert.ok(words[`crew.job.${job}`], job);
      assert.equal(words[`crew.what.${job}`].match(/\./g).length, 1, `${job}: one sentence`);
    }
    assert.match(words['crew.safe'], /19/);
  }
  assert.deepEqual(Object.keys(ar), Object.keys(en));
  for (const word of [/never lift/, /fire/, /glass/, /rubbish/]) assert.match(en['crew.safe'], word);
  assert.match(en['crew.what.look'], /with an adult/);
  for (const text of Object.values(en)) assert.doesNotMatch(text, /[-–—]/, text);
});

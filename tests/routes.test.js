// Checks on the links: which screen each "#link" opens, including the links
// from version 1 that are already in people's messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickScreen } from '../src/ui/routes.js';

const open = (link, trip = null) => pickScreen(link, { consent: true, trip });
const camping = { end: null };
const finished = { end: {} };

test('old links from version 1 open the new tabs', () => {
  assert.equal(open('welcome'), 'plan');
  assert.equal(open('before'), 'plan');
  assert.equal(open('challenge'), 'plan');
  assert.equal(open('trip'), 'camp');
  assert.equal(open('after'), 'result');
  assert.equal(open('results'), 'result');
  assert.equal(open('sources'), 'sources');
});

test('with no link, the most useful tab opens', () => {
  assert.equal(open(''), 'plan');
  assert.equal(open('', camping), 'camp');
  assert.equal(open('', finished), 'result');
  assert.equal(open('nonsense', camping), 'camp');
  assert.equal(open('start', finished), 'result', 'the first screen is not shown again');
});

test('the hidden "count rubbish at a spot" link opens the plan', () => {
  assert.equal(open('count'), 'plan');
  assert.equal(open('count', finished), 'plan');
});

test('without consent every link opens the first screen, except the sources', () => {
  for (const link of ['', 'plan', 'camp', 'result', 'count', 'trip', 'results', 'nonsense']) {
    assert.equal(pickScreen(link, { consent: false, trip: null }), 'start', link);
  }
  assert.equal(pickScreen('sources', { consent: false, trip: null }), 'sources');
});

test('feature screens open by link; "open" ones even before consent', () => {
  const extra = { extraIds: ['kits', 'stage'], openIds: ['stage'] };
  assert.equal(pickScreen('kits', { consent: true, trip: null, ...extra }), 'kits');
  assert.equal(pickScreen('kits', { consent: false, trip: null, ...extra }), 'start');
  assert.equal(pickScreen('stage', { consent: false, trip: null, ...extra }), 'stage');
  assert.equal(pickScreen('nowhere', { consent: true, trip: null, ...extra }), 'plan');
});

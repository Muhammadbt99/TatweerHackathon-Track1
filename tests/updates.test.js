// New versions load by themselves (src/ui/updates.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { watchForUpdates, FRESH_MS, CHECK_MS } from '../src/ui/updates.js';

function setup({ controller = {}, visible = true } = {}) {
  let time = 0;
  const handlers = {};
  const on = (name, fn) => { (handlers[name] ??= []).push(fn); };
  const fire = (name) => (handlers[name] ?? []).forEach((fn) => fn());
  let updates = 0;
  let reloads = 0;
  const intervals = [];
  const sw = {
    controller,
    addEventListener: on,
    getRegistration: () => Promise.resolve({ update: () => { updates += 1; } }),
  };
  const doc = { visibilityState: visible ? 'visible' : 'hidden', addEventListener: on };
  const win = { setInterval: (fn, ms) => { intervals.push(ms); return 1; }, clearInterval: () => {} };
  const watch = watchForUpdates({ sw, doc, win, reload: () => { reloads += 1; }, now: () => time });
  return {
    watch, fire, doc, intervals,
    later: (ms) => { time += ms; },
    get reloads() { return reloads; },
    get updates() { return updates; },
  };
}

test('a new version right after opening the app reloads straight away', () => {
  const s = setup();
  s.later(FRESH_MS - 1);
  s.fire('controllerchange');
  assert.equal(s.reloads, 1);
});

test('a new version while the family is using the app waits until they leave and come back', () => {
  const s = setup();
  s.later(FRESH_MS + 5000);
  s.fire('controllerchange');
  assert.equal(s.reloads, 0, 'nothing they are doing is cut off');
  assert.equal(s.watch.waiting, true);
  s.doc.visibilityState = 'hidden';
  s.fire('visibilitychange');
  assert.equal(s.reloads, 1, 'reloads while the app is out of view');
});

test('the very first install never reloads the page', () => {
  const s = setup({ controller: null });
  s.fire('controllerchange');
  assert.equal(s.reloads, 0);
});

test('it reloads only once, however many times it is told', () => {
  const s = setup();
  s.fire('controllerchange');
  s.fire('controllerchange');
  assert.equal(s.reloads, 1);
});

test('it checks for a new version when the app comes back into view, and every hour', async () => {
  const s = setup();
  s.doc.visibilityState = 'visible';
  s.fire('visibilitychange');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(s.updates, 1);
  assert.deepEqual(s.intervals, [CHECK_MS]);
});

test('no service worker (old browser): nothing happens', () => {
  assert.equal(watchForUpdates({ sw: undefined, doc: {}, win: {}, reload: () => {} }), null);
});

test('the app turns it on, and sw.js takes over at once', () => {
  assert.match(readFileSync(new URL('../app.js', import.meta.url), 'utf8'), /watchForUpdates\(\{ sw: navigator\.serviceWorker/);
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /clients\.claim\(\)/);
});

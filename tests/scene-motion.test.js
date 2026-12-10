// Checks on the people moving in the scene (scene.css): they move only
// with CSS, only on the picture that is showing, and not at all when the
// phone asks for reduced motion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { MOTION } from '../src/scene/people.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const SCENE_CSS = read('src/scene/scene.css');
const PEOPLE_JS = read('src/scene/people.js');

// Every plain rule: { selector, body }. Keyframe steps come out as rules too,
// with selectors like "0%, 100%", which is fine for these checks.
const rules = [...SCENE_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
const keyframes = new Set([...SCENE_CSS.matchAll(/@keyframes\s+([\w-]+)/g)].map(([, name]) => name));

test('every moving part of a person has its motion in scene.css', () => {
  for (const name of MOTION) {
    assert.match(PEOPLE_JS, new RegExp(`'${name}'`), `people.js never uses the class ${name}`);
    assert.match(SCENE_CSS, new RegExp(`\\.${name}\\b`), `scene.css has no rule for .${name}`);
  }
  for (const name of ['arrive', 'breathe', 'bob', 'wave', 'lean', 'sip']) assert.ok(keyframes.has(name), `@keyframes ${name} is missing`);
  // Every animation that is used is defined.
  for (const { body } of rules) {
    const used = /animation(?:-name)?\s*:\s*([\w-]+)/.exec(body);
    if (used && used[1] !== 'none') assert.ok(keyframes.has(used[1]), `animation ${used[1]} has no @keyframes`);
  }
});

test('people turn at their feet (or shoulder), so nothing jumps', () => {
  for (const name of ['alive', 'waves', 'sips']) {
    const rule = rules.find(({ selector }) => selector.split(',').map((s) => s.trim()).includes(`.${name}`));
    assert.ok(rule, `.${name} has its own rule`);
    assert.match(rule.body, /transform-box:\s*fill-box/, `.${name} needs transform-box: fill-box`);
    assert.match(rule.body, /transform-origin:\s*\d+%\s+\d+%/, `.${name} needs a transform-origin in %`);
  }
  // Only cheap things move: transform and opacity.
  for (const { selector, body } of rules) {
    if (!/^\d+%|^from|^to/.test(selector)) continue;
    for (const [, property] of body.matchAll(/([\w-]+)\s*:/g)) {
      assert.ok(['transform', 'opacity', 'animation-timing-function'].includes(property), `a keyframe changes ${property}`);
    }
  }
});

test('anything that keeps moving is paused when its picture is not showing', () => {
  const paused = rules.find(({ selector, body }) => selector.includes(':not(.is-on)') && /animation-play-state:\s*paused/.test(body));
  assert.ok(paused, 'no rule pauses the hidden pictures');
  const looping = rules.filter(({ body }) => /\binfinite\b/.test(body));
  assert.ok(looping.length >= 3);
  for (const { selector } of looping) {
    for (const [, name] of selector.matchAll(/\.([\w-]+)/g)) {
      assert.match(paused.selector, new RegExp(`\\.${name}\\b`), `.${name} loops but is not paused on hidden pictures`);
    }
  }
});

test('reduced motion turns all of it off', () => {
  const base = read('src/ui/base.css');
  const reduce = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\}\s*\}/.exec(base);
  assert.ok(reduce, 'base.css has no reduced-motion rule');
  assert.match(reduce[1], /\*\s*,\s*\*::before\s*,\s*\*::after\s*\{[^}]*animation:\s*none\s*!important/);
  assert.match(reduce[1], /transition:\s*none\s*!important/);
  // Nothing in the scene can win over that rule ...
  assert.doesNotMatch(SCENE_CSS, /!important/);
  // ... and nothing moves the people from JavaScript, where CSS can't stop it.
  for (const file of readdirSync(new URL('../src/scene/', import.meta.url)).filter((f) => f.endsWith('.js'))) {
    assert.doesNotMatch(read(`src/scene/${file}`), /requestAnimationFrame|setInterval|\.animate\(/, file);
  }
});

test('the motion uses no left/right, so Arabic mirrors it by itself', () => {
  assert.doesNotMatch(SCENE_CSS, /(?:^|[\s;{])(?:left|right)\s*:|transform-origin:[^;]*\b(?:left|right)\b|\b(?:margin|padding|border)-(?:left|right)\b/m);
});

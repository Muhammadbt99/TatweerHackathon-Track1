// Checks on the self-running demo page (demo/): its scenes, its words in
// both languages, and its safety rules (example mode only, nothing sent).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SCENES, SAFE_TARGETS, STEP_KINDS, DEFAULT_SECONDS, appUrl, firstNumber } from '../demo/scenes.js';
import { CAPTIONS, DEMO_LANGUAGES, holes, say, sceneText } from '../demo/captions.js';
import { pickScreen } from '../src/ui/routes.js';
import { SCREENS } from '../src/screens/index.js';
import { FEATURES } from '../src/features/registry.js';
import { makeDemoState } from '../src/store.js';
import { NOT_OUR_WORDS, LOOSE_UNIT } from './arabic-words.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const withoutComments = (code) => code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

test('the demo words have the same keys and {names} in English and Arabic', () => {
  assert.deepEqual(Object.keys(DEMO_LANGUAGES).sort(), Object.keys(CAPTIONS).sort());
  const enKeys = Object.keys(CAPTIONS.en).sort();
  assert.deepEqual(Object.keys(CAPTIONS.ar).sort(), enKeys, 'English and Arabic must have the same keys');
  for (const key of enKeys) {
    for (const lang of Object.keys(CAPTIONS)) {
      assert.equal(typeof CAPTIONS[lang][key], 'string', `${lang} ${key}`);
      assert.ok(CAPTIONS[lang][key].trim().length > 0, `${lang} ${key} is empty`);
    }
    assert.deepEqual(holes(CAPTIONS.ar[key]), holes(CAPTIONS.en[key]), `${key}: the {names} differ between English and Arabic`);
  }
});

test('every scene has a title and words, and every scene word belongs to a scene', () => {
  const ids = SCENES.map((scene) => scene.id);
  for (const lang of Object.keys(CAPTIONS)) {
    for (const scene of SCENES) {
      for (const part of ['title', 'text']) assert.ok(CAPTIONS[lang][`scene.${scene.id}.${part}`], `${lang}: scene.${scene.id}.${part} is missing`);
    }
    for (const key of Object.keys(CAPTIONS[lang]).filter((k) => k.startsWith('scene.'))) {
      const [, id, part] = key.split('.');
      assert.ok(ids.includes(id), `${lang} ${key}: no scene "${id}"`);
      assert.ok(['title', 'text', 'plain'].includes(part), `${lang} ${key}: unknown part`);
    }
  }
});

test('the numbers in the words are exactly the numbers each scene reads from the app', () => {
  for (const scene of SCENES) {
    const wanted = holes(CAPTIONS.en[`scene.${scene.id}.text`]);
    assert.deepEqual(Object.keys(scene.read ?? {}).sort(), wanted, `scene ${scene.id}: read and {names} differ`);
    assert.deepEqual(holes(CAPTIONS.en[`scene.${scene.id}.title`]), [], `scene ${scene.id}: the title has no numbers`);
    if (wanted.length > 0) {
      // With numbers, there must be plain words for when a number can't be read.
      for (const lang of Object.keys(CAPTIONS)) {
        const plain = CAPTIONS[lang][`scene.${scene.id}.plain`];
        assert.ok(plain, `${lang}: scene.${scene.id}.plain is missing`);
        assert.deepEqual(holes(plain), [], `${lang}: scene.${scene.id}.plain must have no {names}`);
      }
    } else {
      assert.equal(CAPTIONS.en[`scene.${scene.id}.plain`], undefined, `scene ${scene.id}: plain words are only for scenes with numbers`);
    }
  }
});

test('the scene list is well formed', () => {
  assert.ok(SCENES.length >= 6, 'expected several scenes');
  assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length, 'scene ids must be different');
  let total = 0;
  for (const scene of SCENES) {
    assert.match(scene.id, /^[a-z][a-z-]*$/, `scene id "${scene.id}"`);
    assert.match(scene.hash, /^[a-z][a-z-]*$/, `scene ${scene.id}: hash "${scene.hash}"`);
    const seconds = scene.seconds ?? DEFAULT_SECONDS;
    assert.ok(Number.isFinite(seconds) && seconds >= 5 && seconds <= 12, `scene ${scene.id}: ${seconds} seconds`);
    total += seconds;
    assert.ok(Array.isArray(scene.steps), `scene ${scene.id}: steps must be a list`);
    for (const step of scene.steps) {
      assert.ok(STEP_KINDS.includes(step.do), `scene ${scene.id}: unknown step "${step.do}"`);
      if (step.do === 'tap' || step.do === 'tick') {
        assert.ok(SAFE_TARGETS.includes(step.target), `scene ${scene.id}: ${step.target} is not in SAFE_TARGETS`);
      }
      if (step.do === 'scroll') assert.equal(typeof step.to, 'string', `scene ${scene.id}: scroll needs "to"`);
      if (step.do === 'wait') assert.ok(step.ms > 0 && step.ms <= 3000, `scene ${scene.id}: wait ${step.ms}`);
    }
    for (const [name, how] of Object.entries(scene.read ?? {})) {
      assert.equal(typeof how.from, 'string', `scene ${scene.id}: ${name} needs "from"`);
      assert.ok(['number', 'text', 'value', 'count'].includes(how.as), `scene ${scene.id}: ${name} "as" ${how.as}`);
    }
  }
  assert.ok(total >= 60 && total <= 150, `one loop takes ${total} seconds`);
});

test('every scene opens a screen the app knows (in example mode, it is not sent elsewhere)', () => {
  const screens = [...SCREENS, ...FEATURES.flatMap((f) => f.screens ?? [])];
  const options = {
    consent: true, // example mode counts as consent (app.js hasConsent)
    trip: makeDemoState().trip,
    extraIds: screens.map((s) => s.id),
    openIds: screens.filter((s) => s.open).map((s) => s.id),
  };
  for (const scene of SCENES) {
    assert.equal(pickScreen(scene.hash, options), scene.hash, `scene ${scene.id}: "#${scene.hash}" opens another screen`);
  }
});

test('the app in the demo always runs in example mode (?demo=1)', () => {
  for (const lang of ['en', 'ar', 'fr', undefined, '"><x']) {
    for (const scene of SCENES) {
      const url = new URL(appUrl(lang, scene.hash), 'https://team.github.io/app/demo/');
      assert.equal(url.searchParams.get('demo'), '1');
      assert.equal(url.origin + url.pathname, 'https://team.github.io/app/', 'the app is one folder up');
      assert.ok(['en', 'ar'].includes(url.searchParams.get('lang')));
      assert.equal(url.hash, `#${scene.hash}`);
    }
  }
});

test('the demo never presses anything that sends, shares, prints, copies or deletes', () => {
  for (const target of SAFE_TARGETS) {
    assert.doesNotMatch(target, /send|share|print|copy|clear|remove|again|full|start|save|sc-|menu|lend|delete|undo/i, target);
  }
  const code = withoutComments(read('demo/demo.js'));
  assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|navigator\.share|wa\.me|whatsapp|window\.open|requestAnimationFrame/i);
  assert.match(code, /appUrl\(/, 'the app address comes from appUrl (always ?demo=1)');
  assert.doesNotMatch(code, /['"`][^'"`]*\?[^'"`]*['"`]\s*\+|src\s*=\s*['"`]/, 'no other way to build the app address');
});

test('the Arabic demo words use the glossary\'s words and keep units with their numbers', () => {
  for (const [key, text] of Object.entries(CAPTIONS.ar)) {
    for (const [pattern, rule] of NOT_OUR_WORDS) assert.doesNotMatch(text, pattern, `demo ${key}: ${rule}`);
    assert.doesNotMatch(text, LOOSE_UNIT, `demo ${key}: use \\u00A0 between the number and its unit`);
    const latin = text.replace(/\{\w+\}|Refill\s+Camp|QR/g, '').match(/[A-Za-z]+/g);
    assert.equal(latin, null, `demo ${key}: English letters in the Arabic: ${latin}`);
  }
});

test('the words fill in the numbers, or fall back to the plain words', () => {
  assert.equal(say('en', 'ui.step', { n: 3, total: 10 }), 'Step 3 of 10');
  assert.equal(say('ar', 'ui.step', { n: 3, total: 10 }), 'الخطوة 3 من 10');
  assert.equal(say('en', 'ui.step', { n: 3 }), null, 'a missing number gives null');
  assert.equal(say('en', 'no.such.key'), null);
  const full = sceneText('en', 'station', { jugs: '2', litres: '37.8', bottles: '75' });
  assert.match(full, /Jugs so far: 2\. That is 37\.8 litres, the same water as 75 small bottles\./);
  assert.equal(sceneText('en', 'station', { jugs: '2' }), CAPTIONS.en['scene.station.plain']);
  assert.equal(sceneText('ar', 'report'), CAPTIONS.ar['scene.report.text']);
});

test('numbers are read from the app\'s words as they are shown', () => {
  assert.equal(firstNumber('70.4 litres of water'), '70.4');
  assert.equal(firstNumber('AED 24'), '24');
  assert.equal(firstNumber('1,250 bottles'), '1,250');
  assert.equal(firstNumber('77%'), '77');
  assert.equal(firstNumber('no number'), null);
  assert.equal(firstNumber(undefined), null);
});

test('the demo page has a title, the app icon, and is published with the app', () => {
  const html = read('demo/index.html');
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /rel="icon" href="\.\.\/icons\/icon\.svg"/);
  assert.match(html, /<script type="module" src="demo\.js"><\/script>/);
  assert.doesNotMatch(html, /<iframe[^>]*\ssrc=/, 'the iframe address is set by demo.js (always ?demo=1)');
});

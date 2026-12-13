// Checks on the live goal on the Camp screen: the most bottles that still
// keep the 50% claim (it must agree with the Result's held / not held for
// every input), the three states, and the words in both languages.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { goalBottles, goalProgress, createTrip, tripResults } from '../src/trip.js';
import { planWater } from '../src/plan.js';
import { makeDemoState } from '../src/store.js';
import { setLanguage } from '../src/strings.js';
import en from '../src/lang/en.js';
import ar from '../src/lang/ar.js';
import { goalBox } from '../src/screens/camp.js';

// A trip with the last trip's numbers and this trip's plan.
function tripWith({ last, people = 4, days = 2, bottles = 0, end = null }) {
  const plan = { people, days, weather: 'normal', cooking: true, washing: true, extraLitresPerPersonDay: 0 };
  const trip = createTrip({ code: 'RC-4F7K', plan, planResult: planWater(plan), now: '2026-12-12T08:00:00.000Z' });
  trip.baseline = last === undefined ? { people: 4, days: 2, bottles: 36, sureness: 'counted' } : last;
  trip.counters = { bottlesOpened: bottles, jugFills: 0 };
  trip.end = end;
  return trip;
}

describe('goalBottles', () => {
  test('same people and days: half the last trip', () => {
    assert.equal(goalBottles({ lastBottles: 36, lastPeople: 4, lastDays: 2, people: 4, days: 2 }), 18);
  });

  test('rounds down, so the goal is never more than 50% fewer allows', () => {
    // 7 bottles, same group: half is 3.5, so at most 3.
    assert.equal(goalBottles({ lastBottles: 7, lastPeople: 2, lastDays: 1, people: 2, days: 1 }), 3);
    assert.equal(goalBottles({ lastBottles: 1, lastPeople: 2, lastDays: 1, people: 2, days: 1 }), 0);
  });

  test('scales with this trip\'s people and days', () => {
    // 36 bottles for 4x2 = 4.5 each per day; half is 2.25. 3 people, 1 day: 6.75 -> 6.
    assert.equal(goalBottles({ lastBottles: 36, lastPeople: 4, lastDays: 2, people: 3, days: 1 }), 6);
    assert.equal(goalBottles({ lastBottles: 36, lastPeople: 4, lastDays: 2, people: 8, days: 4 }), 72);
  });

  test('no usable last trip gives null', () => {
    const ok = { lastBottles: 10, lastPeople: 2, lastDays: 2, people: 2, days: 2 };
    assert.equal(goalBottles(ok), 5);
    for (const bad of [{ lastBottles: null }, { lastBottles: undefined }, { lastBottles: NaN }, { lastBottles: -1 }, { lastBottles: 2.5 },
      { lastPeople: null }, { lastPeople: 0 }, { lastDays: null }, { lastDays: 0 }, { people: null }, { days: 0 }]) {
      assert.equal(goalBottles({ ...ok, ...bad }), null, JSON.stringify(bad));
    }
  });

  test('a last trip with no bottles gives null: nothing to cut', () => {
    assert.equal(goalBottles({ lastBottles: 0, lastPeople: 4, lastDays: 2, people: 4, days: 2 }), null);
  });

  test('agrees with the Result held / not held for a wide range of inputs', () => {
    let checked = 0;
    for (const [bP, bD] of [[1, 1], [2, 3], [4, 2], [5, 5], [30, 1]]) {
      for (const [nP, nD] of [[1, 1], [3, 2], [4, 2], [7, 3], [12, 5]]) {
        for (const last of [1, 2, 7, 9, 36, 101]) {
          const goal = goalBottles({ lastBottles: last, lastPeople: bP, lastDays: bD, people: nP, days: nD });
          for (let n = 0; n <= (goal ?? 0) + 3; n += 1) {
            const trip = tripWith({ last: { people: bP, days: bD, bottles: last, sureness: 'counted' }, people: nP, days: nD, bottles: n });
            // Counter only (no end), as on the Camp screen.
            assert.equal(tripResults(trip).claimHeld, n <= goal, `${last} bottles ${bP}x${bD} -> ${n} on ${nP}x${nD}, goal ${goal}`);
            checked += 1;
          }
        }
      }
    }
    assert.ok(checked > 500);
  });

  test('uses the actual people and days of a finished trip, like the Result', () => {
    const trip = tripWith({ people: 4, days: 2, bottles: 5, end: { actualPeople: 4, actualDays: 1, bottlesInRubbish: 5 } });
    assert.equal(goalProgress(trip).goal, 9); // 36 bottles, 4x2 -> 4x1 = 18 -> half is 9
    assert.equal(tripResults(trip).claimHeld, true);
  });
});

describe('goalProgress states', () => {
  const state = (bottles) => goalProgress(tripWith({ bottles })).state; // goal 18

  test('under, close from 75%, over only above the goal', () => {
    assert.equal(state(0), 'under');
    assert.equal(state(13), 'under'); // 13/18 = 72%
    assert.equal(state(14), 'close'); // 77%
    assert.equal(state(18), 'close'); // exactly at the goal still holds
    assert.equal(state(19), 'over');
  });

  test('a goal of 0: calm until the first bottle, then over', () => {
    const last = { people: 2, days: 1, bottles: 1, sureness: 'counted' };
    assert.deepEqual(goalProgress(tripWith({ last, people: 2, days: 1, bottles: 0 })), { goal: 0, bottles: 0, state: 'under' });
    assert.equal(goalProgress(tripWith({ last, people: 2, days: 1, bottles: 1 })).state, 'over');
  });

  test('no last trip, a forgotten one or zero bottles: no goal', () => {
    assert.equal(goalProgress(tripWith({ last: null })), null);
    assert.equal(goalProgress(tripWith({ last: { people: null, days: null, bottles: null, sureness: 'forgot' } })), null);
    assert.equal(goalProgress(tripWith({ last: { people: 4, days: 2, bottles: 0, sureness: 'counted' } })), null);
    assert.equal(goalProgress(null), null);
  });

  test('the example trip shows a calm goal of 18 with 9 so far', () => {
    assert.deepEqual(goalProgress(makeDemoState().trip), { goal: 18, bottles: 9, state: 'under' });
  });
});

// Just enough of a page for src/ui/dom.js, so the box can be drawn in Node.
class FakeNode {
  constructor(tag, text) {
    this.tagName = tag;
    this.text = text;
    this.attributes = {};
    this.children = [];
    this.style = { setProperty() {} };
  }

  append(...nodes) { this.children.push(...nodes); }

  replaceChildren(...nodes) { this.children = nodes; }

  setAttribute(name, value) { this.attributes[name] = value; }

  addEventListener() {}

  get textContent() { return this.text ?? this.children.map((c) => c.textContent).join(''); }

  all() { return [this, ...this.children.flatMap((c) => c.all())]; }
}

function withFakePage(fn) {
  const before = { document: globalThis.document, Node: globalThis.Node };
  globalThis.Node = FakeNode;
  globalThis.document = {
    createElement: (tag) => new FakeNode(tag),
    createElementNS: (ns, tag) => new FakeNode(tag),
    createTextNode: (text) => new FakeNode('#text', text),
  };
  try {
    return fn();
  } finally {
    for (const [name, value] of Object.entries(before)) {
      if (value === undefined) delete globalThis[name];
      else globalThis[name] = value;
    }
  }
}

function draw(trip, lang = 'en') {
  setLanguage(lang);
  try {
    return withFakePage(() => {
      const box = goalBox({ save() {}, refresh() {} }, trip);
      return { box, text: box.textContent, bar: box.all().find((n) => n.attributes.role === 'progressbar') };
    });
  } finally {
    setLanguage('en');
  }
}

describe('the Camp goal box', () => {
  test('under: the line, the count and a calm sentence; the bar has its numbers', () => {
    const { box, text, bar } = draw(tripWith({ bottles: 4 }));
    assert.match(text, /Goal: at most 18 small bottles/);
    assert.match(text, /4 of 18 so far/);
    assert.match(text, /Going well/);
    assert.equal(box.attributes.class, 'goal-box is-under');
    assert.equal(bar.attributes['aria-valuemax'], '18');
    assert.equal(bar.attributes['aria-valuenow'], '4');
    assert.equal(bar.attributes['aria-valuemin'], '0');
    assert.ok(bar.attributes['aria-label']);
  });

  test('close: asks for the jug first', () => {
    const { box, text } = draw(tripWith({ bottles: 15 }));
    assert.match(text, /Getting close\. Try the jug first\./);
    assert.equal(box.attributes.class, 'goal-box is-close');
  });

  test('over: honest and kind, the bar stops at its end', () => {
    const { box, text, bar } = draw(tripWith({ bottles: 21 }));
    assert.match(text, /Over the goal\. Keep counting honestly\./);
    assert.match(text, /21 of 18/);
    assert.equal(box.attributes.class, 'goal-box is-over');
    assert.equal(bar.attributes['aria-valuenow'], '18');
    assert.match(bar.attributes['aria-valuetext'], /21 of 18/);
  });

  test('update() redraws after a tap', () => {
    const trip = tripWith({ bottles: 0 });
    const state = (box) => box.attributes.class;
    withFakePage(() => {
      const box = goalBox({ save() {}, refresh() {} }, trip);
      assert.equal(state(box), 'goal-box is-under');
      trip.counters.bottlesOpened = 19;
      box.update();
      assert.equal(state(box), 'goal-box is-over');
    });
  });

  test('one bottle and none use the right words', () => {
    const one = { people: 2, days: 1, bottles: 3, sureness: 'counted' };
    assert.match(draw(tripWith({ last: one, people: 2, days: 1 })).text, /Goal: at most 1 small bottle(?!s)/);
    const none = { people: 2, days: 1, bottles: 1, sureness: 'counted' };
    assert.match(draw(tripWith({ last: none, people: 2, days: 1 })).text, /Goal: no small bottles/);
  });

  test('no last trip: no bar, one button to add it', () => {
    const { box, text, bar } = draw(tripWith({ last: null }));
    assert.equal(bar, undefined);
    assert.match(text, /Add last trip/);
    assert.ok(box.all().some((n) => n.tagName === 'button' && n.attributes.id === 'camp-goal-add'));
    assert.doesNotMatch(text, /NaN|undefined|null|goal\./);
  });

  test('Arabic: every state is in Arabic, with no English left over', () => {
    for (const bottles of [3, 15, 21]) {
      const { text } = draw(tripWith({ bottles }), 'ar');
      assert.match(text, /الهدف: 18 عبوة صغيرة كحد أقصى/);
      assert.doesNotMatch(text, /[A-Za-z]|goal\./);
    }
    assert.match(draw(tripWith({ last: null }), 'ar').text, /أضيفوا رحلتكم السابقة/);
  });

  test('the words never tell families they are finished', () => {
    for (const key of ['goal.under', 'goal.close', 'goal.over']) {
      assert.doesNotMatch(en[key], /enough|done|reached|finished|well done/i, key);
      assert.ok(ar[key], key);
    }
    for (const key of Object.keys(en).filter((k) => k.startsWith('goal.'))) {
      assert.ok(en[key].split(/\s+/).length <= 10, `${key} is too long`);
    }
  });
});

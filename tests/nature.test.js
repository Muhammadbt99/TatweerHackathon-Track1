// Checks on "What we protect" (src/features/nature/): the feature is valid
// and open before consent; every fact on every card has a source row with a
// link, a quote, a date and a basis; English and Arabic have the same keys
// and say the same numbers; and the screen and the Camp card draw without
// errors in both languages.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, addStrings, setLanguage } from '../src/strings.js';
import { featureProblems } from '../src/ui/features.js';
import nature, { CARD_WORDS, PLACE_WORDS } from '../src/features/nature/index.js';
import en from '../src/features/nature/strings.en.js';
import ar from '../src/features/nature/strings.ar.js';
import { CARDS, SOURCES, FACT_KEYS, cardPages } from '../src/features/nature/cards.js';
import { DRAWING_NAMES } from '../src/features/nature/drawings.js';

// Runs `fn` with the feature's words loaded and the app in one language.
// Only the words it added are taken away again.
function inLanguage(code, fn) {
  const added = Object.entries(nature.strings).map(([lang, table]) => {
    const missing = Object.fromEntries(Object.entries(table).filter(([key]) => !(key in STRINGS[lang])));
    addStrings(lang, missing);
    return [lang, Object.keys(missing)];
  });
  try {
    setLanguage(code);
    return fn();
  } finally {
    setLanguage('en');
    for (const [lang, keys] of added) for (const key of keys) delete STRINGS[lang][key];
  }
}

// Just enough of a page for src/ui/dom.js, so the screen can be drawn in
// Node. Put in place only while `fn` runs.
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

  // Every node under this one (and itself), in page order.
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

const screen = nature.screens[0];
const holes = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const numbers = (text) => [...text.matchAll(/\d+(?:,\d{3})*/g)].map((m) => m[0]).sort();

describe('the feature', () => {
  test('has no problems, one open screen, a menu row and a Camp card', () => {
    assert.deepEqual(featureProblems(nature), []);
    assert.equal(screen.id, 'nature');
    assert.equal(screen.open, true, 'it saves nothing, so it works before consent');
    assert.deepEqual(nature.menuItems.map((m) => m.screen), ['nature']);
    assert.deepEqual(nature.campWidgets.map((w) => w.id), ['nature-camp']);
  });

  test('4 to 6 cards on animals and places, and one on the threat', () => {
    const life = CARDS.filter((c) => c.place !== 'camp');
    assert.ok(life.length >= 4 && life.length <= 6, `${life.length} cards`);
    assert.deepEqual(CARDS.filter((c) => c.place === 'camp').map((c) => c.id), ['threat']);
    assert.ok(life.some((c) => c.place === 'desert') && life.some((c) => c.place === 'sea'), 'desert and coast');
    assert.equal(new Set(CARDS.map((c) => c.id)).size, CARDS.length, 'card ids are unique');
    for (const card of CARDS) {
      assert.ok(DRAWING_NAMES.includes(card.drawing), `${card.id} has a drawing`);
      if (card.place !== 'camp') assert.deepEqual(card.facts, [`nature.${card.id}.why`, `nature.${card.id}.harm`, `nature.${card.id}.more`], card.id);
    }
  });
});

describe('every fact has a source', () => {
  test('each fact on a card has at least one complete source row', () => {
    for (const fact of FACT_KEYS) {
      const rows = SOURCES.filter((row) => row.valueKey === fact);
      assert.ok(rows.length > 0, `${fact} has no source`);
      for (const row of rows) {
        assert.match(row.url, /^https:\/\//, `${fact}: url`);
        assert.match(row.checked, /^\d{4}-\d{2}-\d{2}$/, `${fact}: checked date`);
        assert.equal(row.basis, 'source', `${fact}: basis`);
        assert.ok(row.source.trim() && row.short.trim(), `${fact}: source name`);
        assert.match(row.where, /"[^"]{10,}"/, `${fact}: where holds a quote from the page`);
      }
    }
  });

  test('each source row belongs to a fact on its own card', () => {
    for (const row of SOURCES) {
      const card = CARDS.find((c) => c.id === row.card);
      assert.ok(card, `row for unknown card ${row.card}`);
      assert.ok(card.facts.includes(row.valueKey), `${row.valueKey} is not on card ${row.card}`);
      assert.equal(row.labelKey, `nature.${card.id}.title`);
    }
    // The same page, fact and quote are never listed twice.
    const ids = SOURCES.map((row) => `${row.valueKey} ${row.url}`);
    assert.equal(new Set(ids).size, ids.length);
  });

  test('the Sources screen gets every row, with words in both languages and nothing to fill in', () => {
    assert.equal(nature.sources.length, SOURCES.length);
    for (const row of nature.sources) {
      for (const key of [row.labelKey, row.valueKey]) {
        assert.ok(key in en && key in ar, `${key} has words`);
        assert.doesNotMatch(en[key] + ar[key], /\{/, `${key} has a placeholder the Sources screen won't fill`);
      }
    }
  });

  test('the links under a card list each page once', () => {
    for (const card of CARDS) {
      const urls = cardPages(card.id).map((p) => p.url);
      assert.ok(urls.length > 0, card.id);
      assert.equal(new Set(urls).size, urls.length, card.id);
    }
  });
});

describe('the words', () => {
  test('both languages have the same keys and the same {placeholders}', () => {
    assert.deepEqual(Object.keys(ar), Object.keys(en));
    for (const [key, text] of Object.entries(en)) {
      assert.ok(key.startsWith('nature.'), key);
      assert.deepEqual(holes(ar[key]), holes(text), key);
    }
  });

  test('the words written out in index.js are each card\'s own title and facts, in order', () => {
    inLanguage('en', () => {
      assert.deepEqual(Object.keys(CARD_WORDS), CARDS.map((c) => c.id));
      for (const card of CARDS) {
        const words = CARD_WORDS[card.id]();
        assert.equal(words.title, en[`nature.${card.id}.title`], card.id);
        assert.deepEqual(words.facts, card.facts.map((key) => en[key]), card.id);
        assert.equal(PLACE_WORDS[card.place](), en[`nature.place.${card.place}`], card.id);
      }
    });
  });

  test('every word the cards use exists', () => {
    const used = [
      ...FACT_KEYS,
      ...CARDS.map((c) => `nature.${c.id}.title`),
      ...new Set(CARDS.map((c) => `nature.place.${c.place}`)),
    ];
    for (const key of used) assert.ok(key in en, `missing English: ${key}`);
  });

  // A fact must say the same in both languages, so its numbers must match.
  // One exception: Arabic writes "the 1970s" in words.
  test('each fact has the same numbers in English and Arabic', () => {
    for (const key of FACT_KEYS) {
      const english = en[key].replace(/1970s/, '');
      assert.deepEqual(numbers(ar[key]), numbers(english), key);
    }
  });

  test('the Arabic has no English letters and uses Arabic quotes', () => {
    for (const [key, text] of Object.entries(ar)) {
      assert.doesNotMatch(text, /[A-Za-z]/, `${key} has English letters`);
      assert.doesNotMatch(text, /"/, `${key}: quotes in Arabic are « »`);
    }
  });
});

describe('the screen', () => {
  for (const lang of ['en', 'ar']) {
    test(`draws every card, its words and its links (${lang})`, () => {
      inLanguage(lang, () => withFakePage(() => {
        const page = new FakeNode('main');
        page.append(...screen.render({ state: {} }));
        const text = page.textContent;
        const table = lang === 'en' ? en : ar;
        for (const card of CARDS) assert.ok(text.includes(table[`nature.${card.id}.title`]), card.id);
        for (const key of FACT_KEYS) assert.ok(text.includes(table[key]), key);
        assert.doesNotMatch(text, /nature\.|undefined|NaN|null/, 'a key or a broken value shows');
        const links = page.all().filter((n) => n.tagName === 'a').map((n) => n.attributes.href);
        for (const row of SOURCES) assert.ok(links.includes(row.url), `no link to ${row.url}`);
        assert.ok(links.includes('#sources'));
        for (const n of page.all().filter((x) => x.attributes.target === '_blank')) {
          assert.equal(n.attributes.rel, 'noopener noreferrer');
        }
      }));
    });
  }

  test('the Camp card links to the screen', () => {
    inLanguage('en', () => withFakePage(() => {
      const card = nature.campWidgets[0].render({ trip: { code: 'RC-4F7K' } });
      assert.equal(card.tagName, 'a');
      assert.equal(card.attributes.href, '#nature');
      assert.match(card.textContent, /Who lives here\?.*Why bottles matter/);
    }));
  });
});

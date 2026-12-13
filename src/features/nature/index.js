// WHAT WE PROTECT (#nature, "What we protect" in the menu, and a small
// "Who lives here?" card on the Camp tab). Short cards on the animals and
// places of Al Dhafra's desert and sea, why each one matters, and how
// rubbish left behind harms it, plus one card on the threat itself. It
// answers the judges' "what you are protecting, and what threatens it".
//
// Files in this folder:
//   cards.js     the cards and the source of every fact (tested)
//   drawings.js  the small line drawings on the cards
//
// Every fact sentence has at least one row in `sources` (cards.js SOURCES),
// so it is also on the Sources screen with its link, the words we checked
// on the page and the date. Under each card are links to its pages.
//
// Open before consent (open: true): it saves nothing and sends nothing.

import { t, formatDate } from '../../strings.js';
import { planWater } from '../../plan.js';
import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { fold } from '../../ui/components.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { CARDS, SOURCES, cardPages } from './cards.js';
import { drawing } from './drawings.js';

// Page titles stay in English (the pages' own language). <bdi> keeps them
// in order inside Arabic.
const english = (text) => h('bdi', { lang: 'en', dir: 'ltr' }, text);

// The fold under a card: the longer facts, then the pages they come from.
function moreFold(card, more) {
  return fold({
    id: `nature-from-${card.id}`,
    label: t('nature.from'),
    children: [
      more.map((fact) => h('p', {}, fact)),
      h('ul', { class: 'nature-from' }, cardPages(card.id).map((page) => h('li', {},
        h('a', { class: 'link', href: page.url, target: '_blank', rel: 'noopener noreferrer' }, english(page.short)),
        h('span', { class: 'hint' }, t('sources.checked', { date: formatDate(page.checked) }))))),
    ],
  });
}

// Each card's words, written out key by key so every t('nature.…') call
// is literal and checked by tests/strings.test.js. The facts are in the
// same order as card.facts in cards.js (tests/nature.test.js checks that).
export const CARD_WORDS = {
  camel: () => ({ title: t('nature.camel.title'), facts: [t('nature.camel.why'), t('nature.camel.harm'), t('nature.camel.more')] }),
  oryx: () => ({ title: t('nature.oryx.title'), facts: [t('nature.oryx.why'), t('nature.oryx.harm'), t('nature.oryx.more')] }),
  plants: () => ({ title: t('nature.plants.title'), facts: [t('nature.plants.why'), t('nature.plants.harm'), t('nature.plants.more')] }),
  turtle: () => ({ title: t('nature.turtle.title'), facts: [t('nature.turtle.why'), t('nature.turtle.harm'), t('nature.turtle.more')] }),
  dugong: () => ({ title: t('nature.dugong.title'), facts: [t('nature.dugong.why'), t('nature.dugong.harm'), t('nature.dugong.more')] }),
  threat: () => ({ title: t('nature.threat.title'), facts: [t('nature.threat.camp'), t('nature.threat.campers'), t('nature.threat.winter')] }),
};

export const PLACE_WORDS = {
  desert: () => t('nature.place.desert'),
  sea: () => t('nature.place.sea'),
  camp: () => t('nature.place.camp'),
};

function cardItem(card) {
  const words = CARD_WORDS[card.id]();
  const isThreat = card.place === 'camp';
  // Life cards: why, harm (always shown), more (in the fold). The threat
  // card shows all three of its lines as a short list.
  const [first, harm, more] = words.facts;
  return h('li', { class: ['nature-card', `is-${card.place}`], id: `nature-${card.id}` },
    h('div', { class: 'nature-head' },
      drawing(card.drawing),
      h('div', {},
        h('p', { class: 'nature-place' }, PLACE_WORDS[card.place]()),
        h('h2', {}, words.title))),
    isThreat
      ? h('ul', { class: 'nature-points' }, words.facts.map((fact) => h('li', {}, fact)))
      : [h('p', {}, first), h('p', { class: 'nature-harm' }, icon('warn'), h('span', {}, harm))],
    moreFold(card, isThreat ? [] : [more]));
}

const screen = {
  id: 'nature',
  // Always the Camp tab's night picture, however it is opened (card, menu or link).
  time: 'night',
  titleKey: 'nature.title',
  open: true, // saves nothing, so judges and families can read it before the consent ticks

  scene(ctx) {
    const plan = ctx.state?.trip?.plan ?? { people: 4, days: 2, weather: 'normal' };
    ctx.scene.setPlan(plan, planWater(plan));
  },

  render() {
    return [
      h('div', { class: 'sky' }, h('h1', {}, t('nature.title')), h('p', { class: 'lede' }, t('nature.lede'))),
      h('div', { class: 'panel' },
        h('ul', { class: 'nature-cards' }, CARDS.map(cardItem)),
        h('section', { class: 'nature-do' },
          h('h2', {}, icon('jug'), h('span', {}, t('nature.doTitle'))),
          h('ul', { class: 'nature-points' }, [t('nature.do1'), t('nature.do2'), t('nature.do3')].map((line) => h('li', {}, line)))),
        h('p', { class: 'hint' }, t('nature.allSources'), ' ', h('a', { class: 'link', href: '#sources' }, t('nature.sourcesLink')))),
    ];
  },
};

// On the Camp tab: "Who lives here? Why bottles matter", a link to #nature.
const campWidget = {
  id: 'nature-camp',
  render() {
    return h('a', { class: 'nature-card-link', id: 'nature-camp-link', href: '#nature' },
      drawing('camel', 'nature-card-drawing'),
      h('span', { class: 'nature-card-words' }, h('b', {}, t('nature.cardTitle')), h('span', {}, t('nature.cardText'))),
      icon('arrow', { className: 'nature-go' }));
  },
};

// The Sources screen rows need only the fields it knows.
const sourceRow = ({ labelKey, valueKey, source, url, where, checked, basis }) => ({ labelKey, valueKey, source, url, where, checked, basis });

export default {
  id: 'nature',
  strings: { en, ar },
  styles: [new URL('./nature.css', import.meta.url).href],
  screens: [screen],
  menuItems: [{ screen: 'nature', iconName: 'globe', labelKey: 'nature.title' }],
  campWidgets: [campWidget],
  sources: SOURCES.map(sourceRow),
};

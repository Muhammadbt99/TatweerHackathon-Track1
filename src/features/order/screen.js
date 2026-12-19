// The "Check a water order" screen (#order). A shop owner types in the
// trip and what the customer is buying; the screen says "Enough water",
// "Too little" or "More than needed". A teacher can switch to "Group trip"
// (up to 200 people) and print a short plan.
//
// It works before the consent ticks (open: true) because it saves NOTHING:
// no storage, no trip, nothing sent. The numbers only live in memory while
// the app is open, so a language switch keeps them.
//
// The maths is in check.js and the words in words.js; this file only shows them.

import { t, formatNumber } from '../../strings.js';
import { CONSTANTS } from '../../constants.js';
import { h, fill } from '../../ui/dom.js';
import { button, stepper, choices, tickBox, fold } from '../../ui/components.js';
import { readWholeNumber, setFieldError, radioValue } from '../../ui/forms.js';
import { checkOrder, ORDER_LIMITS, MEDIUM_BOTTLE_LITRES } from './check.js';
import { answerWords, swapWords, sumRows, ruleWords, sourcesLine, printLines } from './words.js';

// What the screen starts with. Changed in memory only, never saved.
const FIRST = { mode: 'shop', people: 4, days: 2, weather: 'normal', cooking: true, washing: true, jugs: '', smallBottles: '', mediumBottles: '' };
let last = { ...FIRST };

// The morning scene: never more than two rows of people, even for 200.
const SCENE_PEOPLE = 20;

function sums(rows) {
  return h('ul', { class: 'sums' }, rows.map((row) => h('li', { class: row.isTotal && 'is-total' }, h('span', {}, row.words), h('b', {}, row.text))));
}

// The short plan a teacher prints. Hidden on screen (order.css).
function printSheet(lines) {
  return [
    h('h2', {}, lines.title),
    h('p', {}, lines.trip),
    h('p', { class: 'order-print-big' }, h('strong', {}, lines.jugs), h('br'), lines.litres),
    sums(lines.rows),
    lines.order && h('p', {}, lines.order),
    lines.answer && h('p', {}, lines.answer),
    h('p', { class: 'order-print-minimum' }, lines.minimum),
    h('p', { class: 'order-print-small' }, lines.sources),
    h('p', { class: 'order-print-small' }, lines.madeWith),
  ];
}

function render(ctx) {
  const days = stepper({ id: 'o-days', label: t('plan.days'), value: last.days, ...ORDER_LIMITS[last.mode].days, iconName: 'calendar' });
  const count = (id, label, limits) => stepper({ id, label, value: last[id.slice(2)], ...limits, maxLength: String(limits.max).length });
  const jugs = count('o-jugs', t('order.jugs', { n: formatNumber(CONSTANTS.jugLitres.value) }), ORDER_LIMITS.jugs);
  const small = count('o-smallBottles', t('order.smallBottles', { n: Math.round(CONSTANTS.smallBottleLitres.value * 1000) }), ORDER_LIMITS.smallBottles);
  const medium = count('o-mediumBottles', t('order.mediumBottles', { n: formatNumber(MEDIUM_BOTTLE_LITRES) }), ORDER_LIMITS.mediumBottles);

  // The people box changes its top number with the mode, so it is rebuilt.
  const peopleBox = h('div');
  let people;
  function makePeople(mode, value) {
    people = stepper({ id: 'o-people', label: t('plan.people'), value, ...ORDER_LIMITS[mode].people, iconName: 'people' });
    fill(peopleBox, people.root);
  }
  makePeople(last.mode, last.people);

  const answer = h('div', { class: 'order-answer', 'aria-live': 'polite' });
  const details = h('div', { class: 'order-details' });
  const groupHint = h('p', { class: 'hint' }, t('order.groupHint'));
  const printButton = button({ id: 'order-print', label: t('order.print'), kind: 'soft', iconName: 'book', onClick: () => window.print() });
  const workingBody = h('div', { class: 'stack' });
  // Made once: replacing it while someone taps it would lose the tap.
  const sourcesLink = h('a', { class: 'link', href: '#sources' }, t('plan.seeSources'));
  const sheet = h('div', { class: 'order-print', id: 'order-print-sheet' });

  const form = h('form', { id: 'form-order', class: 'stack', novalidate: true },
    h('p', { class: 'order-lede' }, t('order.lede'), ' ', h('span', { class: 'hint' }, t('order.savesNothing'))),
    choices({
      name: 'order-mode', legend: t('order.mode'), value: last.mode,
      options: [
        { value: 'shop', label: t('order.modeShop'), iconName: 'people' },
        { value: 'group', label: t('order.modeGroup'), iconName: 'tent' },
      ],
    }),
    groupHint,
    h('div', { class: 'pair' }, peopleBox, days.root),
    choices({
      name: 'order-weather', legend: t('plan.weather'), hideLegend: true, value: last.weather,
      options: [
        { value: 'normal', label: t('plan.weatherNormal'), iconName: 'sun' },
        { value: 'hot', label: t('plan.weatherHot'), iconName: 'hot' },
      ],
    }),
    h('h2', { class: 'order-buying' }, t('order.buyingTitle')),
    jugs.root,
    h('div', { class: 'pair' }, small.root, medium.root),
    details,
    printButton,
    h('div', { class: 'folds' },
      fold({
        id: 'order-adjust',
        label: t('plan.adjust'),
        children: [
          h('p', { class: 'hint' }, t('order.adjustHint')),
          tickBox({ id: 'o-cooking', label: t('plan.cooking'), checked: last.cooking }),
          tickBox({ id: 'o-washing', label: t('plan.washing'), checked: last.washing }),
        ],
      }),
      fold({ id: 'order-working', label: t('plan.workingTitle'), children: [workingBody, sourcesLink] })));

  // Reads the form, or gives null if a number is missing or wrong.
  function readForm() {
    const mode = radioValue(form, 'order-mode') === 'group' ? 'group' : 'shop';
    const boxes = [
      ['people', people.input, ORDER_LIMITS[mode].people, {}],
      ['days', days.input, ORDER_LIMITS[mode].days, {}],
      ['jugs', jugs.input, ORDER_LIMITS.jugs, { optional: true, emptyValue: 0 }],
      ['smallBottles', small.input, ORDER_LIMITS.smallBottles, { optional: true, emptyValue: 0 }],
      ['mediumBottles', medium.input, ORDER_LIMITS.mediumBottles, { optional: true, emptyValue: 0 }],
    ];
    const read = {};
    let ok = true;
    for (const [name, input, limits, options] of boxes) {
      const result = readWholeNumber(input, limits, options);
      setFieldError(input, result.error ?? null);
      if (result.error) ok = false;
      read[name] = result.value;
      last[name] = input.value; // remembered as typed, in memory only
    }
    const trip = {
      mode,
      people: read.people,
      days: read.days,
      weather: radioValue(form, 'order-weather') === 'hot' ? 'hot' : 'normal',
      cooking: form.querySelector('#o-cooking').checked,
      washing: form.querySelector('#o-washing').checked,
    };
    last = { ...last, mode, weather: trip.weather, cooking: trip.cooking, washing: trip.washing };
    groupHint.hidden = mode === 'group';
    printButton.hidden = mode !== 'group';
    if (!ok) return null;
    return { trip, bought: { jugs: read.jugs, smallBottles: read.smallBottles, mediumBottles: read.mediumBottles } };
  }

  // Runs every time something changes.
  function update() {
    const input = readForm();
    if (!input) {
      // A wrong or missing number: no answer, so an old one can't mislead.
      fill(answer, h('strong', { class: 'order-headline is-fix' }, t('order.fixNumbers')));
      fill(details);
      fill(sheet);
      return;
    }
    const check = checkOrder(input.trip, input.bought);
    const words = answerWords(check);
    fill(answer,
      h('strong', { class: ['order-headline', `is-${words.status}`] }, words.headline),
      words.lines.map((line) => h('p', { class: 'order-line' }, line)));
    const swap = swapWords(check);
    fill(details,
      h('p', { class: 'order-compare' }, words.compare),
      h('p', { class: 'hint' }, words.includes),
      swap && h('p', { class: 'order-swap' }, swap.text, swap.hint && [h('br'), h('span', { class: 'hint' }, swap.hint)]));
    fill(workingBody,
      sums(sumRows(input.trip, check)),
      ruleWords(check).map((line) => h('p', {}, line)),
      h('p', { class: 'hint' }, sourcesLine(input.trip)));
    // Only a group trip has a printed plan (the sheet is empty for a shop).
    fill(sheet, input.trip.mode === 'group' && printSheet(printLines(input.trip, check)));
    ctx.scene.setPlan({ people: Math.min(SCENE_PEOPLE, input.trip.people) }, check.plan);
  }

  form.addEventListener('input', update);
  form.addEventListener('change', (event) => {
    // A new mode changes the top number of the people box.
    if (event.target.name === 'order-mode') makePeople(radioValue(form, 'order-mode'), people.input.value);
    update();
  });
  form.addEventListener('submit', (event) => event.preventDefault()); // nothing to send

  update();
  return [
    h('div', { class: 'sky order-sky' }, h('h1', {}, t('order.title')), answer),
    h('div', { class: 'panel' }, form),
    sheet,
  ];
}

export default {
  id: 'order',
  time: 'morning',
  titleKey: 'order.title',
  open: true, // saves nothing, so a shop can use it without the family's consent ticks
  render,
};

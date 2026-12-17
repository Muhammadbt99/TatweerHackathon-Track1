// PLASTIC SAVED: on the Result tab, "That is about 410 g of plastic you did
// not throw away". It uses the app's own count of fewer small bottles
// (results.bottlesAvoided from src/trip.js) times the weight of one 500 ml
// bottle. Nothing is shown when there are not fewer bottles.
//
// Files in this folder:
//   weight.js  the maths, rounding and words (tested in tests/plastic.test.js)

import { h } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import en from './strings.en.js';
import ar from './strings.ar.js';
import { BOTTLE_GRAMS, plasticLine, plasticHint } from './weight.js';

function renderPlastic(ctx) {
  const line = plasticLine(ctx.results);
  if (!line) return null;
  return h('section', { id: 'plastic-saved', class: 'plastic-saved' },
    h('p', { class: 'goal' }, icon('bottle'), h('span', {}, line)),
    h('p', { class: 'hint' }, plasticHint()));
}

export default {
  id: 'plastic',
  strings: { en, ar },
  resultsWidgets: [{ id: 'plastic', order: -30, render: renderPlastic }],
  sources: [
    {
      value: BOTTLE_GRAMS,
      labelKey: 'plastic.src.bottle.label',
      valueKey: 'plastic.src.bottle.value',
      noteKey: 'plastic.src.bottle.note',
      source: 'Masafi press release, 16 March 2011: "Masafi unveils lightest 500ml water bottles in the UAE with 23 per cent reduced plastic" (published by Zawya)',
      url: 'https://www.zawya.com/en/press-release/masafi-unveils-lightest-500ml-water-bottles-in-the-uae-with-23-per-cent-reduced-plastic-yuxbg05l',
      where: 'First paragraph: "At a weight of just 13 grams, Masafi is the first company in the food and beverage sector across the Middle East to introduce the new eco-friendly bottles". Checked against Sidel (FoodIngredientsFirst, 6 Dec 2013, https://www.foodingredientsfirst.com/news/new-sidel-rightweight-pet-water-bottle-results-in-less-weight-and-great-consumer-experience.html): "an average of 12 grams for commercial 0.5 litre water bottles available on the market". The two sources checked give 12 g and 13 g; we use the UAE brand\'s 13 g',
      checked: '2026-12-12',
      basis: 'source',
    },
  ],
};

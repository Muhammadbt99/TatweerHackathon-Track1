// CHECK A WATER ORDER (#order): for a shop counter or a school trip.
// A shop owner who sells water asked for this in our usability test: sell
// the right amount, and warn customers who packed too little. A teacher can
// switch to "Group trip" (up to 200 people) and print a short plan.
//
// Files in this folder:
//   check.js   the maths: planWater's total against what is bought (tested)
//   words.js   the words for every answer, in English and Arabic (tested)
//   screen.js  the screen itself
//
// Privacy: the screen saves nothing and sends nothing, so it is open before
// the consent ticks (open: true).

import en from './strings.en.js';
import ar from './strings.ar.js';
import screen from './screen.js';

export default {
  id: 'order',
  strings: { en, ar },
  styles: [new URL('./order.css', import.meta.url).href],
  screens: [screen],
  menuItems: [{ screen: 'order', iconName: 'jug', labelKey: 'order.title' }],
};
